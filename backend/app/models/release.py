"""TechnologyRelease model for AI models, programming languages, and frameworks."""

import uuid
from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import DateTime, String, Text, UniqueConstraint, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.types import JSONType


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class TechnologyRelease(Base):
    __tablename__ = "technology_releases"
    __table_args__ = (UniqueConstraint("name", "version", "provider", name="uq_release_name_version_provider"),)

    id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(200), index=True, nullable=False)
    release_type: Mapped[str] = mapped_column(
        String(50), index=True, nullable=False
    )  # ai_model | language | framework | tool
    provider: Mapped[str] = mapped_column(String(120), index=True, nullable=False)
    version: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    category: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    official_url: Mapped[str] = mapped_column(String(1024), nullable=False)
    release_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), index=True, nullable=True)
    specs: Mapped[dict] = mapped_column(JSONType, default=dict, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
