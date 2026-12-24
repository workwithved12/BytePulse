"""Articles API endpoints."""

import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.article import Article
from app.schemas.articles import ArticleResponse, PaginatedArticlesResponse

router = APIRouter(prefix="/articles", tags=["articles"])


@router.get("", response_model=PaginatedArticlesResponse)
async def list_articles(
    category: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Article)
    count_stmt = select(func.count(Article.id))
    if category:
        stmt = stmt.where(Article.category == category)
        count_stmt = count_stmt.where(Article.category == category)

    total = (await db.execute(count_stmt)).scalar_one()
    stmt = (
        stmt.order_by(desc(Article.published_at), desc(Article.collected_at))
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    items = list((await db.execute(stmt)).scalars().all())
    return PaginatedArticlesResponse(items=items, total=total, page=page, page_size=page_size)


@router.get("/latest", response_model=list[ArticleResponse])
async def latest_articles(
    limit: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Article).order_by(desc(Article.published_at), desc(Article.collected_at)).limit(limit)
    return list((await db.execute(stmt)).scalars().all())


@router.get("/search", response_model=PaginatedArticlesResponse)
async def search_articles(
    q: str = Query(..., min_length=1, max_length=200),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    pattern = f"%{q.strip()}%"
    condition = or_(
        Article.title.ilike(pattern),
        Article.summary.ilike(pattern),
        Article.raw_content.ilike(pattern),
    )
    total = (await db.execute(select(func.count(Article.id)).where(condition))).scalar_one()
    stmt = (
        select(Article)
        .where(condition)
        .order_by(desc(Article.published_at), desc(Article.collected_at))
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    items = list((await db.execute(stmt)).scalars().all())
    return PaginatedArticlesResponse(items=items, total=total, page=page, page_size=page_size)


@router.get("/{article_id}", response_model=ArticleResponse)
async def get_article(article_id: str, db: AsyncSession = Depends(get_db)):
    try:
        uid = uuid.UUID(article_id)
        stmt = select(Article).where(Article.id == uid)
    except ValueError:
        stmt = select(Article).where(Article.slug == article_id)

    article = (await db.execute(stmt)).scalar_one_or_none()
    if article is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Article not found.")
    return article
