"""Programming languages and frameworks releases API endpoints."""

import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.release import TechnologyRelease
from app.schemas.releases import PaginatedReleasesResponse, TechnologyReleaseResponse

router = APIRouter(prefix="/releases", tags=["releases"])


@router.get("", response_model=PaginatedReleasesResponse)
async def list_releases(
    release_type: Optional[str] = Query(default=None, pattern="^(language|framework|tool)$"),
    q: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(TechnologyRelease).where(TechnologyRelease.release_type != "ai_model")
    count_stmt = select(func.count(TechnologyRelease.id)).where(
        TechnologyRelease.release_type != "ai_model"
    )
    if release_type:
        stmt = stmt.where(TechnologyRelease.release_type == release_type)
        count_stmt = count_stmt.where(TechnologyRelease.release_type == release_type)
    if q:
        stmt = stmt.where(TechnologyRelease.name.ilike(f"%{q}%"))
        count_stmt = count_stmt.where(TechnologyRelease.name.ilike(f"%{q}%"))

    total = (await db.execute(count_stmt)).scalar_one()
    items = list(
        (
            await db.execute(
                stmt.order_by(desc(TechnologyRelease.release_date))
                .offset((page - 1) * page_size)
                .limit(page_size)
            )
        )
        .scalars()
        .all()
    )
    return PaginatedReleasesResponse(items=items, total=total, page=page, page_size=page_size)


@router.get("/{release_id}", response_model=TechnologyReleaseResponse)
async def get_release(release_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    release = (
        await db.execute(select(TechnologyRelease).where(TechnologyRelease.id == release_id))
    ).scalar_one_or_none()
    if release is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Release not found.")
    return release
