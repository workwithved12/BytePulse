"""Ingestion pipeline: fetch, deduplicate, summarize, embed, and persist."""

from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.logging import get_logger
from app.models.article import Article, ArticleEmbedding
from app.models.source import IngestionRun, Source
from app.services.ai.client import generate_embedding, generate_summary
from app.services.ingestion.arxiv import fetch_arxiv_papers
from app.services.ingestion.base import IngestedItem, compute_content_hash, ensure_utc, slugify
from app.services.ingestion.rss import fetch_rss_items

logger = get_logger("ingestion.pipeline")


async def run_source_ingestion(db: AsyncSession, source: Source) -> IngestionRun:
    run = IngestionRun(source_id=source.id, status="running")
    db.add(run)
    await db.commit()
    await db.refresh(run)

    try:
        items: list[IngestedItem] = []
        if source.source_type in ("rss", "blog"):
            items = await fetch_rss_items(source.url, source.category)
        elif source.source_type == "arxiv":
            query = (source.config or {}).get("query", "cat:cs.AI OR cat:cs.LG")
            items = await fetch_arxiv_papers(search_query=query)

        run.items_fetched = len(items)
        created = 0
        skipped = 0

        for item in items:
            content_hash = compute_content_hash(item.title, item.canonical_url, item.raw_content)
            existing = await db.execute(
                select(Article).where(
                    (Article.canonical_url == item.canonical_url)
                    | (Article.content_hash == content_hash)
                )
            )
            if existing.scalar_one_or_none() is not None:
                skipped += 1
                continue

            summary = await generate_summary(item.title, item.raw_content)
            if not summary and item.raw_content:
                summary = item.raw_content[:320] + ("..." if len(item.raw_content) > 320 else "")

            base_slug = slugify(item.title)
            unique_slug = f"{base_slug}-{content_hash[:8]}"

            article = Article(
                source_id=source.id,
                title=item.title[:500],
                slug=unique_slug,
                canonical_url=item.canonical_url,
                content_hash=content_hash,
                author=item.author,
                category=item.category,
                raw_content=item.raw_content,
                summary=summary,
                importance_score=0.6,
                published_at=ensure_utc(item.published_at),
                metadata_json=item.metadata_json,
            )
            db.add(article)
            await db.flush()

            embedding = await generate_embedding(f"{item.title}\n{summary or ''}")
            if embedding is not None:
                db.add(
                    ArticleEmbedding(
                        article_id=article.id,
                        embedding=embedding,
                        model_name="configured-embedding",
                    )
                )
            created += 1

        run.items_created = created
        run.items_skipped = skipped
        run.status = "success"
        run.finished_at = datetime.now(timezone.utc)
        source.last_collected_at = run.finished_at
        source.last_error = None
        await db.commit()
        logger.info("ingestion_success", source=source.name, created=created, skipped=skipped)
        return run

    except Exception as exc:
        run.status = "failed"
        run.error_message = str(exc)
        run.finished_at = datetime.now(timezone.utc)
        source.last_error = str(exc)
        await db.commit()
        logger.error("ingestion_failed", source=source.name, error=str(exc))
        return run
