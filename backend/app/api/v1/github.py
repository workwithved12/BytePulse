"""GitHub Trending Intelligence API endpoints."""

import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.models.repository import Repository
from app.schemas.github import PaginatedRepositoriesResponse, RepositoryDetailResponse

router = APIRouter(prefix="/github", tags=["github"])


@router.get("/trending", response_model=PaginatedRepositoriesResponse)
async def list_trending_repositories(
    language: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Repository)
    count_stmt = select(func.count(Repository.id))
    if language:
        stmt = stmt.where(Repository.language.ilike(language))
        count_stmt = count_stmt.where(Repository.language.ilike(language))

    total = (await db.execute(count_stmt)).scalar_one()
    items = list(
        (
            await db.execute(
                stmt.order_by(desc(Repository.trend_score), desc(Repository.stars_count))
                .offset((page - 1) * page_size)
                .limit(page_size)
            )
        )
        .scalars()
        .all()
    )
    return PaginatedRepositoriesResponse(items=items, total=total, page=page, page_size=page_size)


@router.get("/repositories/{repo_id}", response_model=RepositoryDetailResponse)
async def get_repository(repo_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    repo = (
        await db.execute(
            select(Repository)
            .options(selectinload(Repository.snapshots))
            .where(Repository.id == repo_id)
        )
    ).scalar_one_or_none()
    if repo is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Repository not found.")
    return repo
