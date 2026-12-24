"""Authentication and user preferences tests."""

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_register_login_and_preferences(client: AsyncClient):
    # Register
    reg_resp = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "dev@bytepulse.ai",
            "full_name": "Dev User",
            "password": "StrongPassword123!",
        },
    )
    assert reg_resp.status_code == 201
    data = reg_resp.json()
    assert "access_token" in data
    token = data["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Me
    me_resp = await client.get("/api/v1/auth/me", headers=headers)
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == "dev@bytepulse.ai"

    # Update preferences & interests
    pref_resp = await client.put(
        "/api/v1/users/preferences",
        headers=headers,
        json={"interests": ["ai", "rust", "python"], "theme": "dark"},
    )
    assert pref_resp.status_code == 200
    assert set(pref_resp.json()["interests"]) == {"ai", "rust", "python"}

    # Login
    login_resp = await client.post(
        "/api/v1/auth/login",
        json={"email": "dev@bytepulse.ai", "password": "StrongPassword123!"},
    )
    assert login_resp.status_code == 200
    assert login_resp.json()["user"]["email"] == "dev@bytepulse.ai"
