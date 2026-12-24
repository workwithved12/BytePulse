"""Bookmarks API endpoints."""

import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.engagement import Bookmark
from app.models.user import User
from app.schemas.engagement import BookmarkCreateRequest, BookmarkResponse

router = APIRouter(prefix="/bookmarks", tags=["bookmarks"])


@router.get("", response_model=list[BookmarkResponse])
async def list_bookmarks(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Bookmark)
        .where(Bookmark.user_id == current_user.id)
        .order_by(desc(Bookmark.created_at))
    )
    return list(result.scalars().all())


@router.post("", response_model=BookmarkResponse, status_code=status.HTTP_201_CREATED)
async def create_bookmark(
    payload: BookmarkCreateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    existing = (
        await db.execute(
            select(Bookmark).where(
                Bookmark.user_id == current_user.id,
                Bookmark.item_type == payload.item_type,
                Bookmark.item_id == payload.item_id,
            )
        )
    ).scalar_one_or_none()
    if existing is not None:
        return existing

    bookmark = Bookmark(
        user_id=current_user.id,
        item_type=payload.item_type,
        item_id=payload.item_id,
        title=payload.title,
        url=payload.url,
    )
    db.add(bookmark)
    await db.commit()
    await db.refresh(bookmark)
    return bookmark


@router.delete("/{bookmark_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_bookmark(
    bookmark_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    bookmark = (
        await db.execute(
            select(Bookmark).where(Bookmark.id == bookmark_id, Bookmark.user_id == current_user.id)
        )
    ).scalar_one_or_none()
    if bookmark is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Bookmark not found.")
    await db.delete(bookmark)
    await db.commit()
