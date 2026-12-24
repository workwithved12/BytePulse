"""arXiv API connector for permitted research paper metadata."""

import xml.etree.ElementTree as ET
from datetime import datetime, timezone

import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

from app.core.logging import get_logger
from app.services.ingestion.base import IngestedItem, normalize_url

logger = get_logger("ingestion.arxiv")

ATOM_NS = {"atom": "http://www.w3.org/2005/Atom"}


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=1, max=8), reraise=True)
async def fetch_arxiv_papers(
    search_query: str = "cat:cs.AI OR cat:cs.LG OR cat:cs.CL",
    max_results: int = 15,
) -> list[IngestedItem]:
    params = {
        "search_query": search_query,
        "start": 0,
        "max_results": max_results,
        "sortBy": "submittedDate",
        "sortOrder": "descending",
    }
    async with httpx.AsyncClient(timeout=20.0, follow_redirects=True) as client:
        resp = await client.get("https://export.arxiv.org/api/query", params=params)
        resp.raise_for_status()

    root = ET.fromstring(resp.text)
    items: list[IngestedItem] = []

    for entry in root.findall("atom:entry", ATOM_NS):
        title_el = entry.find("atom:title", ATOM_NS)
        id_el = entry.find("atom:id", ATOM_NS)
        summary_el = entry.find("atom:summary", ATOM_NS)
        published_el = entry.find("atom:published", ATOM_NS)

        if title_el is None or id_el is None:
            continue

        title = " ".join((title_el.text or "").split())
        url = normalize_url(id_el.text or "")
        abstract = " ".join((summary_el.text or "").split()) if summary_el is not None else ""
        authors = [
            a.find("atom:name", ATOM_NS).text
            for a in entry.findall("atom:author", ATOM_NS)
            if a.find("atom:name", ATOM_NS) is not None and a.find("atom:name", ATOM_NS).text
        ]

        published_at = datetime.now(timezone.utc)
        if published_el is not None and published_el.text:
            try:
                published_at = datetime.fromisoformat(published_el.text.replace("Z", "+00:00"))
            except ValueError:
                pass

        items.append(
            IngestedItem(
                title=title,
                canonical_url=url,
                category="research",
                raw_content=abstract,
                author=", ".join(authors[:5]) if authors else None,
                published_at=published_at,
                metadata_json={"source_format": "arxiv", "authors": authors},
            )
        )
    logger.info("arxiv_fetched", count=len(items))
    return items
