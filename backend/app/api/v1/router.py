"""API v1 router aggregating all domain routers."""

from fastapi import APIRouter

from app.api.v1 import (
    admin,
    articles,
    assistant,
    auth,
    bookmarks,
    github,
    models,
    notifications,
    releases,
    research,
    users,
)

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(articles.router)
api_router.include_router(models.router)
api_router.include_router(releases.router)
api_router.include_router(github.router)
api_router.include_router(research.router)
api_router.include_router(assistant.router)
api_router.include_router(bookmarks.router)
api_router.include_router(notifications.router)
api_router.include_router(admin.router)
