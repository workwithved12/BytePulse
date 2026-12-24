"""AI Technology Assistant API endpoints."""

import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_user
from app.core.config import get_settings
from app.core.database import get_db
from app.models.assistant import ChatMessage, ChatThread
from app.models.user import User
from app.schemas.assistant import ChatMessageResponse, ChatRequest, ChatThreadResponse
from app.services.ai.rag import answer_with_rag

router = APIRouter(prefix="/assistant", tags=["assistant"])


@router.get("/status")
async def assistant_status(current_user: User = Depends(get_current_user)):
    settings = get_settings()
    if settings.ai_configured:
        return {
            "ai_configured": True,
            "message": "AI features are enabled.",
        }
    return {
        "ai_configured": False,
        "message": "AI features temporarily unavailable — configure an API key to enable",
    }


@router.post("/chat", response_model=ChatThreadResponse)
async def chat(
    payload: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if payload.thread_id is not None:
        thread = (
            await db.execute(
                select(ChatThread).where(
                    ChatThread.id == payload.thread_id,
                    ChatThread.user_id == current_user.id,
                )
            )
        ).scalar_one_or_none()
        if thread is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Thread not found.")
    else:
        title = payload.message.strip()[:80]
        thread = ChatThread(user_id=current_user.id, title=title)
        db.add(thread)
        await db.flush()

    user_msg = ChatMessage(
        thread_id=thread.id,
        role="user",
        content=payload.message.strip(),
        citations=[],
    )
    db.add(user_msg)

    answer_text, citations = await answer_with_rag(db, payload.message.strip())
    assistant_msg = ChatMessage(
        thread_id=thread.id,
        role="assistant",
        content=answer_text,
        citations=citations,
    )
    db.add(assistant_msg)
    await db.commit()

    result = await db.execute(
        select(ChatThread)
        .options(selectinload(ChatThread.messages))
        .where(ChatThread.id == thread.id)
    )
    return result.scalar_one()


@router.get("/threads", response_model=list[ChatThreadResponse])
async def list_threads(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(ChatThread)
        .options(selectinload(ChatThread.messages))
        .where(ChatThread.user_id == current_user.id)
        .order_by(desc(ChatThread.updated_at))
    )
    return list(result.scalars().all())


@router.get("/threads/{thread_id}", response_model=ChatThreadResponse)
async def get_thread(
    thread_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    thread = (
        await db.execute(
            select(ChatThread)
            .options(selectinload(ChatThread.messages))
            .where(ChatThread.id == thread_id, ChatThread.user_id == current_user.id)
        )
    ).scalar_one_or_none()
    if thread is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Thread not found.")
    return thread


@router.delete("/threads/{thread_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_thread(
    thread_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    thread = (
        await db.execute(
            select(ChatThread).where(ChatThread.id == thread_id, ChatThread.user_id == current_user.id)
        )
    ).scalar_one_or_none()
    if thread is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Thread not found.")
    await db.delete(thread)
    await db.commit()
