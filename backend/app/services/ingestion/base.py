"""Base ingestion connector and normalization utilities."""

import hashlib
import re
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Optional
from urllib.parse import urlparse, urlunparse


@dataclass
class IngestedItem:
    title: str
    canonical_url: str
    category: str
    raw_content: str = ""
    author: Optional[str] = None
    published_at: Optional[datetime] = None
    metadata_json: dict[str, Any] = field(default_factory=dict)


def normalize_url(url: str) -> str:
    parsed = urlparse(url.strip())
    clean = parsed._replace(fragment="", query=parsed.query)
    return urlunparse(clean).rstrip("/")


def compute_content_hash(title: str, canonical_url: str, raw_content: str = "") -> str:
    payload = f"{title.strip().lower()}|{canonical_url.strip().lower()}|{raw_content[:500].strip().lower()}"
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def slugify(text: str, max_length: int = 80) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    if not slug:
        slug = "article"
    return slug[:max_length].rstrip("-")


def ensure_utc(dt: Optional[datetime]) -> datetime:
    if dt is None:
        return datetime.now(timezone.utc)
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)
