"""GitHub Repository schemas."""

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class RepositorySnapshotResponse(BaseModel):
    stars_count: int
    forks_count: int
    captured_at: datetime

    model_config = {"from_attributes": True}


class RepositoryResponse(BaseModel):
    id: uuid.UUID
    github_id: int
    full_name: str
    description: Optional[str] = None
    html_url: str
    language: Optional[str] = None
    stars_count: int
    forks_count: int
    open_issues_count: int
    topics: list[str] = []
    trend_score: float
    repo_created_at: Optional[datetime] = None
    last_pushed_at: Optional[datetime] = None
    updated_at: datetime

    model_config = {"from_attributes": True}


class RepositoryDetailResponse(RepositoryResponse):
    snapshots: list[RepositorySnapshotResponse] = []


class PaginatedRepositoriesResponse(BaseModel):
    items: list[RepositoryResponse]
    total: int
    page: int
    page_size: int
