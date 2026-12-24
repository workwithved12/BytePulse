"""RSS and Atom feed connector with retry and timeout handling."""

from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from typing import Optional

import feedparser
import httpx
from bs4 import BeautifulSoup
from tenacity import retry, stop_after_attempt, wait_exponential

from app.core.logging import get_logger
from app.services.ingestion.base import IngestedItem, normalize_url

logger = get_logger("ingestion.rss")


def _clean_html(html: str) -> str:
    if not html:
        return ""
    soup = BeautifulSoup(html, "html.parser")
    return soup.get_text(separator=" ", strip=True)


def _parse_date(entry: dict) -> Optional[datetime]:
    for key in ("published", "updated"):
        raw = entry.get(key)
        if raw:
            try:
                dt = parsedate_to_datetime(raw)
                if dt.tzinfo is None:
                    dt = dt.replace(tzinfo=timezone.utc)
                return dt.astimezone(timezone.utc)
            except Exception:
                pass
    return datetime.now(timezone.utc)


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=1, max=8), reraise=True)
async def fetch_rss_items(url: str, category: str, limit: int = 20) -> list[IngestedItem]:
    async with httpx.AsyncClient(timeout=15.0, follow_redirects=True) as client:
        resp = await client.get(url, headers={"User-Agent": "BytePulse/1.0 (+https://bytepulse.ai)"})
        resp.raise_for_status()

    parsed = feedparser.parse(resp.text)
    items: list[IngestedItem] = []
    for entry in parsed.entries[:limit]:
        link = entry.get("link")
        title = (entry.get("title") or "").strip()
        if not link or not title:
            continue
        summary_html = entry.get("summary") or entry.get("description") or ""
        items.append(
            IngestedItem(
                title=title,
                canonical_url=normalize_url(link),
                category=category,
                raw_content=_clean_html(summary_html),
                author=entry.get("author"),
                published_at=_parse_date(entry),
                metadata_json={"source_format": "rss"},
            )
        )
    logger.info("rss_fetched", url=url, count=len(items))
    return items
