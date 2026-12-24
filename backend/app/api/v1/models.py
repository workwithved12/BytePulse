"""AI Models tracker API endpoints."""

import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.release import TechnologyRelease
from app.schemas.releases import PaginatedReleasesResponse, TechnologyReleaseResponse

router = APIRouter(prefix="/models", tags=["models"])


@router.get("", response_model=PaginatedReleasesResponse)
async def list_ai_models(
    provider: Optional[str] = None,
    q: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(TechnologyRelease).where(TechnologyRelease.release_type == "ai_model")
    count_stmt = select(func.count(TechnologyRelease.id)).where(
        TechnologyRelease.release_type == "ai_model"
    )
    if provider:
        stmt = stmt.where(TechnologyRelease.provider.ilike(f"%{provider}%"))
        count_stmt = count_stmt.where(TechnologyRelease.provider.ilike(f"%{provider}%"))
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


@router.get("/compare", response_model=list[TechnologyReleaseResponse])
async def compare_models(
    ids: list[uuid.UUID] = Query(..., min_length=2, max_length=5),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(TechnologyRelease).where(
            TechnologyRelease.id.in_(ids),
            TechnologyRelease.release_type == "ai_model",
        )
    )
    return list(result.scalars().all())


@router.get("/{model_id}", response_model=TechnologyReleaseResponse)
async def get_ai_model(model_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    model = (
        await db.execute(
            select(TechnologyRelease).where(
                TechnologyRelease.id == model_id,
                TechnologyRelease.release_type == "ai_model",
            )
        )
    ).scalar_one_or_none()
    if model is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="AI model not found.")
    return model
