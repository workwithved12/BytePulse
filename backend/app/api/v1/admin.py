"""Admin API endpoints (protected by role-based access control)."""

import uuid
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_admin
from app.core.config import get_settings
from app.core.database import get_db
from app.models.article import Article
from app.models.source import IngestionRun, Source
from app.models.user import User
from app.schemas.admin import (
    IngestionRunResponse,
    SourceCreateRequest,
    SourceResponse,
    SourceUpdateRequest,
    SystemHealthResponse,
)
from app.services.ingestion.pipeline import run_source_ingestion

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/health", response_model=SystemHealthResponse)
async def admin_health(
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    settings = get_settings()
    total_articles = (await db.execute(select(func.count(Article.id)))).scalar_one()
    active_sources = (
        await db.execute(select(func.count(Source.id)).where(Source.is_active.is_(True)))
    ).scalar_one()
    since = datetime.now(timezone.utc) - timedelta(hours=24)
    failed_runs_24h = (
        await db.execute(
            select(func.count(IngestionRun.id)).where(
                IngestionRun.status == "failed",
                IngestionRun.started_at >= since,
            )
        )
    ).scalar_one()
    total_users = (await db.execute(select(func.count(User.id)))).scalar_one()

    return SystemHealthResponse(
        status="healthy",
        database="connected",
        ai_configured=settings.ai_configured,
        total_articles=total_articles,
        active_sources=active_sources,
        failed_runs_24h=failed_runs_24h,
        total_users=total_users,
    )


@router.get("/sources", response_model=list[SourceResponse])
async def list_sources(
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Source).order_by(desc(Source.created_at)))
    return list(result.scalars().all())


@router.post("/sources", response_model=SourceResponse, status_code=status.HTTP_201_CREATED)
async def create_source(
    payload: SourceCreateRequest,
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    existing = (
        await db.execute(select(Source).where(Source.url == payload.url))
    ).scalar_one_or_none()
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A source with this URL already exists.",
        )
    source = Source(**payload.model_dump())
    db.add(source)
    await db.commit()
    await db.refresh(source)
    return source


@router.patch("/sources/{source_id}", response_model=SourceResponse)
async def update_source(
    source_id: uuid.UUID,
    payload: SourceUpdateRequest,
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    source = (await db.execute(select(Source).where(Source.id == source_id))).scalar_one_or_none()
    if source is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Source not found.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(source, field, value)
    await db.commit()
    await db.refresh(source)
    return source


@router.post("/sources/{source_id}/ingest", response_model=IngestionRunResponse)
async def trigger_source_ingestion(
    source_id: uuid.UUID,
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    source = (await db.execute(select(Source).where(Source.id == source_id))).scalar_one_or_none()
    if source is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Source not found.")
    return await run_source_ingestion(db, source)


@router.get("/ingestion-runs", response_model=list[IngestionRunResponse])
async def list_ingestion_runs(
    admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(IngestionRun).order_by(desc(IngestionRun.started_at)).limit(50)
    )
    return list(result.scalars().all())
