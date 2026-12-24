"""Research Radar API endpoints (arXiv and scientific papers)."""

import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.article import Article
from app.schemas.articles import ArticleResponse, PaginatedArticlesResponse

router = APIRouter(prefix="/research", tags=["research"])


@router.get("", response_model=PaginatedArticlesResponse)
async def list_research_papers(
    q: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Article).where(Article.category == "research")
    count_stmt = select(func.count(Article.id)).where(Article.category == "research")
    if q:
        stmt = stmt.where(Article.title.ilike(f"%{q}%"))
        count_stmt = count_stmt.where(Article.title.ilike(f"%{q}%"))

    total = (await db.execute(count_stmt)).scalar_one()
    items = list(
        (
            await db.execute(
                stmt.order_by(desc(Article.published_at), desc(Article.collected_at))
                .offset((page - 1) * page_size)
                .limit(page_size)
            )
        )
        .scalars()
        .all()
    )
    return PaginatedArticlesResponse(items=items, total=total, page=page, page_size=page_size)


@router.get("/{paper_id}", response_model=ArticleResponse)
async def get_research_paper(paper_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    paper = (
        await db.execute(
            select(Article).where(Article.id == paper_id, Article.category == "research")
        )
    ).scalar_one_or_none()
    if paper is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Research paper not found.")
    return paper
