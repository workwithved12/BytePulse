"""Article and Research schemas."""

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class ArticleResponse(BaseModel):
    id: uuid.UUID
    source_id: Optional[uuid.UUID] = None
    title: str
    slug: str
    canonical_url: str
    author: Optional[str] = None
    category: str
    summary: Optional[str] = None
    raw_content: Optional[str] = None
    importance_score: float
    published_at: Optional[datetime] = None
    collected_at: datetime
    metadata_json: dict = {}

    model_config = {"from_attributes": True}


class PaginatedArticlesResponse(BaseModel):
    items: list[ArticleResponse]
    total: int
    page: int
    page_size: int
