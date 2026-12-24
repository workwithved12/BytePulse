"""TechnologyRelease schemas (AI models, programming languages, frameworks)."""

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class TechnologyReleaseResponse(BaseModel):
    id: uuid.UUID
    name: str
    release_type: str
    provider: str
    version: Optional[str] = None
    category: str
    summary: Optional[str] = None
    official_url: str
    release_date: Optional[datetime] = None
    specs: dict = {}
    created_at: datetime

    model_config = {"from_attributes": True}


class PaginatedReleasesResponse(BaseModel):
    items: list[TechnologyReleaseResponse]
    total: int
    page: int
    page_size: int
