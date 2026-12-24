"""Configurable OpenAI-compatible AI client for summarization, classification, and embeddings."""

from typing import Optional

from openai import AsyncOpenAI

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger("ai.client")


def get_ai_client() -> Optional[AsyncOpenAI]:
    settings = get_settings()
    if not settings.ai_configured:
        return None
    return AsyncOpenAI(
        api_key=settings.LLM_API_KEY,
        base_url=settings.LLM_BASE_URL,
    )


async def generate_summary(title: str, content: str) -> Optional[str]:
    client = get_ai_client()
    if client is None or not content.strip():
        return None
    settings = get_settings()
    try:
        response = await client.chat.completions.create(
            model=settings.LLM_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a concise technology editor. Summarize the provided article in 2-3 "
                        "factual sentences without inventing any details not present in the source."
                    ),
                },
                {
                    "role": "user",
                    "content": f"Title: {title}\n\nContent:\n{content[:3500]}",
                },
            ],
            max_tokens=180,
            temperature=0.2,
        )
        return (response.choices[0].message.content or "").strip() or None
    except Exception as exc:
        logger.warning("ai_summary_failed", error=str(exc))
        return None


async def generate_embedding(text: str) -> Optional[list[float]]:
    client = get_ai_client()
    if client is None or not text.strip():
        return None
    settings = get_settings()
    try:
        resp = await client.embeddings.create(
            model=settings.EMBEDDING_MODEL,
            input=text[:6000],
        )
        return resp.data[0].embedding
    except Exception as exc:
        logger.warning("ai_embedding_failed", error=str(exc))
        return None
