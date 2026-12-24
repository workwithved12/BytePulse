"""AI Assistant schemas."""

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class Citation(BaseModel):
    title: str
    url: str
    source: Optional[str] = None
    published_at: Optional[str] = None


class ChatRequest(BaseModel):
    thread_id: Optional[uuid.UUID] = None
    message: str = Field(min_length=1, max_length=4000)


class ChatMessageResponse(BaseModel):
    id: uuid.UUID
    role: str
    content: str
    citations: list[Citation] = []
    created_at: datetime

    model_config = {"from_attributes": True}


class ChatThreadResponse(BaseModel):
    id: uuid.UUID
    title: str
    created_at: datetime
    updated_at: datetime
    messages: list[ChatMessageResponse] = []

    model_config = {"from_attributes": True}
