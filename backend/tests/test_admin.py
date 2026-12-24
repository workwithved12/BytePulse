"""Admin RBAC and source management tests."""

import pytest
from httpx import AsyncClient

from app.models.user import User


@pytest.mark.asyncio
async def test_admin_rbac_and_sources(client: AsyncClient, admin_user: User):
    # Regular user cannot access admin
    reg = await client.post(
        "/api/v1/auth/register",
        json={"email": "regular@bytepulse.ai", "full_name": "Regular", "password": "Password123!"},
    )
    user_token = reg.json()["access_token"]
    forbidden = await client.get(
        "/api/v1/admin/health", headers={"Authorization": f"Bearer {user_token}"}
    )
    assert forbidden.status_code == 403

    # Admin can access health & create sources
    login = await client.post(
        "/api/v1/auth/login",
        json={"email": "admin@bytepulse.ai", "password": "AdminPass123!"},
    )
    admin_token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {admin_token}"}

    health = await client.get("/api/v1/admin/health", headers=headers)
    assert health.status_code == 200
    assert health.json()["status"] == "healthy"

    src = await client.post(
        "/api/v1/admin/sources",
        headers=headers,
        json={
            "name": "Python Insider",
            "url": "https://blog.python.org/feeds/posts/default",
            "source_type": "rss",
            "category": "programming",
            "collection_interval_minutes": 60,
        },
    )
    assert src.status_code == 201
    assert src.json()["name"] == "Python Insider"
