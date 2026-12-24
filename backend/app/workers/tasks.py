"""Celery background tasks for scheduled ingestion."""

import asyncio

from sqlalchemy import select

from app.core.database import AsyncSessionLocal
from app.core.logging import get_logger
from app.models.release import TechnologyRelease
from app.models.repository import Repository, RepositorySnapshot
from app.models.source import Source
from app.services.ingestion.github import fetch_github_trending_repos
from app.services.ingestion.huggingface import fetch_huggingface_models
from app.services.ingestion.pipeline import run_source_ingestion
from app.workers.celery_app import celery_app

logger = get_logger("workers.tasks")


async def _ingest_all():
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(Source).where(Source.is_active.is_(True)))
        sources = list(result.scalars().all())
        for source in sources:
            await run_source_ingestion(db, source)


async def _sync_github():
    repos = await fetch_github_trending_repos(limit=25)
    async with AsyncSessionLocal() as db:
        for item in repos:
            result = await db.execute(
                select(Repository).where(Repository.github_id == item["github_id"])
            )
            repo = result.scalar_one_or_none()
            if repo is None:
                repo = Repository(**item)
                db.add(repo)
                await db.flush()
            else:
                for k, v in item.items():
                    setattr(repo, k, v)
            db.add(
                RepositorySnapshot(
                    repository_id=repo.id,
                    stars_count=repo.stars_count,
                    forks_count=repo.forks_count,
                )
            )
        await db.commit()


async def _sync_huggingface():
    models = await fetch_huggingface_models(limit=20)
    async with AsyncSessionLocal() as db:
        for item in models:
            result = await db.execute(
                select(TechnologyRelease).where(
                    TechnologyRelease.name == item["name"],
                    TechnologyRelease.provider == item["provider"],
                )
            )
            if result.scalar_one_or_none() is None:
                db.add(TechnologyRelease(**item))
        await db.commit()


@celery_app.task(name="app.workers.tasks.ingest_all_active_sources")
def ingest_all_active_sources():
    asyncio.run(_ingest_all())


@celery_app.task(name="app.workers.tasks.sync_github_trending")
def sync_github_trending():
    asyncio.run(_sync_github())


@celery_app.task(name="app.workers.tasks.sync_huggingface_models")
def sync_huggingface_models():
    asyncio.run(_sync_huggingface())
