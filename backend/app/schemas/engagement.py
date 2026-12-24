"""Bookmark and Notification schemas."""

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class BookmarkCreateRequest(BaseModel):
    item_type: str
    item_id: uuid.UUID
    title: str
    url: str


class BookmarkResponse(BaseModel):
    id: uuid.UUID
    item_type: str
    item_id: uuid.UUID
    title: str
    url: str
    created_at: datetime

    model_config = {"from_attributes": True}


class NotificationResponse(BaseModel):
    id: uuid.UUID
    notification_type: str
    title: str
    message: str
    link_url: Optional[str] = None
    is_read: bool
    created_at: datetime

    model_config = {"from_attributes": True}
