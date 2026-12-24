"""User preferences and interests endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_user
from app.api.v1.auth import _serialize_user
from app.core.database import get_db
from app.models.user import User, UserInterest
from app.schemas.auth import UserPreferencesUpdate, UserResponse

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/preferences", response_model=UserResponse)
async def get_preferences(current_user: User = Depends(get_current_user)):
    return _serialize_user(current_user)


@router.put("/preferences", response_model=UserResponse)
async def update_preferences(
    payload: UserPreferencesUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    prefs = dict(current_user.preferences or {})
    if payload.theme is not None:
        prefs["theme"] = payload.theme
    if payload.email_notifications is not None:
        prefs["email_notifications"] = payload.email_notifications
    if payload.push_notifications is not None:
        prefs["push_notifications"] = payload.push_notifications
    if payload.digest_frequency is not None:
        prefs["digest_frequency"] = payload.digest_frequency
    current_user.preferences = prefs

    if payload.interests is not None:
        await db.execute(delete(UserInterest).where(UserInterest.user_id == current_user.id))
        unique_topics = list(dict.fromkeys(t.strip().lower() for t in payload.interests if t.strip()))
        for slug in unique_topics:
            db.add(UserInterest(user_id=current_user.id, topic_slug=slug))

    await db.commit()
    result = await db.execute(
        select(User)
        .options(selectinload(User.interests))
        .where(User.id == current_user.id)
        .execution_options(populate_existing=True)
    )
    updated_user = result.scalar_one()
    return _serialize_user(updated_user)
