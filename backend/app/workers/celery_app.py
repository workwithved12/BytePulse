"""Celery application and Celery Beat schedule configuration."""

from celery import Celery
from celery.schedules import crontab

from app.core.config import get_settings

settings = get_settings()

celery_app = Celery(
    "bytepulse",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
    include=["app.workers.tasks"],
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    beat_schedule={
        "ingest-active-sources-every-30-min": {
            "task": "app.workers.tasks.ingest_all_active_sources",
            "schedule": crontab(minute="*/30"),
        },
        "sync-github-trending-hourly": {
            "task": "app.workers.tasks.sync_github_trending",
            "schedule": crontab(minute=15),
        },
        "sync-huggingface-models-hourly": {
            "task": "app.workers.tasks.sync_huggingface_models",
            "schedule": crontab(minute=45),
        },
    },
)
