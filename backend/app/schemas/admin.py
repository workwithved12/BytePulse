"""Admin and Ingestion schemas."""

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class SourceCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=200)
    url: str = Field(min_length=5, max_length=1024)
    source_type: str = Field(pattern="^(rss|github|huggingface|arxiv|blog)$")
    category: str = Field(min_length=2, max_length=100)
    collection_interval_minutes: int = Field(default=60, ge=5, le=1440)
    is_active: bool = True
    config: dict = {}


class SourceUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    url: Optional[str] = Field(default=None, min_length=5, max_length=1024)
    category: Optional[str] = None
    collection_interval_minutes: Optional[int] = Field(default=None, ge=5, le=1440)
    is_active: Optional[bool] = None
    config: Optional[dict] = None


class SourceResponse(BaseModel):
    id: uuid.UUID
    name: str
    url: str
    source_type: str
    category: str
    collection_interval_minutes: int
    is_active: bool
    last_collected_at: Optional[datetime] = None
    last_error: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class IngestionRunResponse(BaseModel):
    id: uuid.UUID
    source_id: uuid.UUID
    status: str
    items_fetched: int
    items_created: int
    items_skipped: int
    error_message: Optional[str] = None
    started_at: datetime
    finished_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class SystemHealthResponse(BaseModel):
    status: str
    database: str
    ai_configured: bool
    total_articles: int
    active_sources: int
    failed_runs_24h: int
    total_users: int
