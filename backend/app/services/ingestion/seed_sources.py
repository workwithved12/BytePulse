"""Idempotent seed script for reliable public BytePulse sources."""

import asyncio
import sys
from sqlalchemy import func, select

from app.core.database import AsyncSessionLocal
from app.models.source import Source
from app.services.ingestion.pipeline import run_source_ingestion
from app.workers.tasks import _sync_github, _sync_huggingface

DEFAULT_SOURCES = [
    {
        "name": "OpenAI News",
        "url": "https://openai.com/news/rss.xml",
        "source_type": "rss",
        "category": "ai",
        "collection_interval_minutes": 30,
    },
    {
        "name": "Google AI Blog",
        "url": "https://blog.google/technology/ai/rss/",
        "source_type": "rss",
        "category": "ai",
        "collection_interval_minutes": 30,
    },
    {
        "name": "GitHub Blog",
        "url": "https://github.blog/feed/",
        "source_type": "rss",
        "category": "programming",
        "collection_interval_minutes": 30,
    },
    {
        "name": "Cloudflare Blog",
        "url": "https://blog.cloudflare.com/rss/",
        "source_type": "rss",
        "category": "infrastructure",
        "collection_interval_minutes": 30,
    },
    {
        "name": "Python Insider",
        "url": "https://blog.python.org/feeds/posts/default?alt=rss",
        "source_type": "rss",
        "category": "programming",
        "collection_interval_minutes": 60,
    },
    {
        "name": "Rust Blog",
        "url": "https://blog.rust-lang.org/feed.xml",
        "source_type": "rss",
        "category": "programming",
        "collection_interval_minutes": 60,
    },
    {
        "name": "Next.js Blog",
        "url": "https://nextjs.org/feed.xml",
        "source_type": "rss",
        "category": "frameworks",
        "collection_interval_minutes": 60,
    },
    {
        "name": "The Hacker News",
        "url": "https://feeds.feedburner.com/TheHackersNews",
        "source_type": "rss",
        "category": "cybersecurity",
        "collection_interval_minutes": 360,
    },
    {
        "name": "arXiv CS.AI & CS.LG",
        "url": "http://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.LG&sortBy=submittedDate&sortOrder=descending&max_results=15",
        "source_type": "arxiv",
        "category": "research",
        "collection_interval_minutes": 60,
    },
]


async def seed_and_ingest(if_empty: bool = False) -> None:
    async with AsyncSessionLocal() as db:
        if if_empty:
            count = (await db.execute(select(func.count(Source.id)))).scalar_one()
            if count > 0:
                print(f"SKIP: database already has {count} sources.")
                return

        for item in DEFAULT_SOURCES:
            existing = (
                await db.execute(select(Source).where(Source.url == item["url"]))
            ).scalar_one_or_none()
            if existing is None:
                db.add(Source(**item, is_active=True))
        await db.commit()

        sources = list((await db.execute(select(Source).where(Source.is_active.is_(True)))).scalars().all())
        succeeded = 0
        failed = 0
        for source in sources:
            run = await run_source_ingestion(db, source)
            if run.status == "success":
                succeeded += 1
                print(f"OK: {source.name} -> created={run.items_created}, skipped={run.items_skipped}")
            else:
                failed += 1
                print(f"FAIL: {source.name} -> {run.error_message}")
        print(f"SUMMARY: total_sources={len(sources)}, succeeded={succeeded}, failed={failed}")

    await _sync_github()
    await _sync_huggingface()
    print("SYNC: GitHub trending and Hugging Face models synced.")


if __name__ == "__main__":
    asyncio.run(seed_and_ingest(if_empty="--if-empty" in sys.argv))

