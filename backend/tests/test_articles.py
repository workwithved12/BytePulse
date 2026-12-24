"""Articles, deduplication, and assistant tests."""

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.article import Article
from app.services.ingestion.base import compute_content_hash


@pytest.mark.asyncio
async def test_articles_list_and_search(client: AsyncClient, db_session: AsyncSession):
    url = "https://example.com/news/python-3-14"
    title = "Python 3.14 Released with Performance Improvements"
    art = Article(
        title=title,
        slug="python-3-14-released",
        canonical_url=url,
        content_hash=compute_content_hash(title, url, "Python 3.14 release notes"),
        category="programming",
        summary="Python 3.14 brings faster execution.",
    )
    db_session.add(art)
    await db_session.commit()

    resp = await client.get("/api/v1/articles")
    assert resp.status_code == 200
    assert resp.json()["total"] == 1

    search_resp = await client.get("/api/v1/articles/search?q=Python")
    assert search_resp.status_code == 200
    assert search_resp.json()["total"] == 1
    assert search_resp.json()["items"][0]["slug"] == "python-3-14-released"


@pytest.mark.asyncio
async def test_assistant_requires_auth_and_handles_unconfigured_key(client: AsyncClient):
    unauth = await client.post("/api/v1/assistant/chat", json={"message": "What happened in AI?"})
    assert unauth.status_code == 401

    reg = await client.post(
        "/api/v1/auth/register",
        json={"email": "ai@bytepulse.ai", "full_name": "AI User", "password": "Password123!"},
    )
    token = reg.json()["access_token"]
    resp = await client.post(
        "/api/v1/assistant/chat",
        headers={"Authorization": f"Bearer {token}"},
        json={"message": "What happened in AI today?"},
    )
    assert resp.status_code == 200
    messages = resp.json()["messages"]
    assert len(messages) == 2
    assert "not configured" in messages[1]["content"].lower()

    status_resp = await client.get(
        "/api/v1/assistant/status",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert status_resp.status_code == 200
    assert status_resp.json()["ai_configured"] is False
    assert "unavailable" in status_resp.json()["message"].lower()


@pytest.mark.asyncio
async def test_assistant_and_ai_client_when_enabled(
    client: AsyncClient, db_session: AsyncSession, monkeypatch: pytest.MonkeyPatch
):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock

    from app.core.config import get_settings
    from app.services.ai.client import generate_embedding, generate_summary

    monkeypatch.setenv("LLM_API_KEY", "test-key-123")
    get_settings.cache_clear()

    try:
        fake_chat_resp = SimpleNamespace(
            choices=[SimpleNamespace(message=SimpleNamespace(content="Grounded AI summary [1]."))]
        )
        fake_embed_resp = SimpleNamespace(data=[SimpleNamespace(embedding=[0.1, 0.2, 0.3])])
        fake_client = SimpleNamespace(
            chat=SimpleNamespace(
                completions=SimpleNamespace(create=AsyncMock(return_value=fake_chat_resp))
            ),
            embeddings=SimpleNamespace(create=AsyncMock(return_value=fake_embed_resp)),
        )
        monkeypatch.setattr("app.services.ai.client.get_ai_client", lambda: fake_client)
        monkeypatch.setattr("app.services.ai.rag.get_ai_client", lambda: fake_client)

        summary = await generate_summary("Test Title", "Test article content.")
        assert summary == "Grounded AI summary [1]."

        embedding = await generate_embedding("Test Title")
        assert embedding == [0.1, 0.2, 0.3]

        db_session.add(
            Article(
                title="AI Release 1.0",
                slug="ai-release-1-0",
                canonical_url="https://example.com/ai-release",
                content_hash=compute_content_hash("AI Release 1.0", "https://example.com/ai-release", "Details"),
                category="ai",
                summary="AI Release 1.0 details.",
            )
        )
        await db_session.commit()

        reg = await client.post(
            "/api/v1/auth/register",
            json={"email": "ai_on@bytepulse.ai", "full_name": "AI On", "password": "Password123!"},
        )
        token = reg.json()["access_token"]

        status_resp = await client.get(
            "/api/v1/assistant/status",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert status_resp.status_code == 200
        assert status_resp.json()["ai_configured"] is True

        chat_resp = await client.post(
            "/api/v1/assistant/chat",
            headers={"Authorization": f"Bearer {token}"},
            json={"message": "Tell me about AI Release 1.0"},
        )
        assert chat_resp.status_code == 200
        messages = chat_resp.json()["messages"]
        assert messages[1]["content"] == "Grounded AI summary [1]."
        assert len(messages[1]["citations"]) >= 1
    finally:
        monkeypatch.delenv("LLM_API_KEY", raising=False)
        get_settings.cache_clear()
