"""Hugging Face Hub API connector for newly updated AI models."""

from datetime import datetime, timezone
from typing import Any

import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger("ingestion.huggingface")


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=1, max=8), reraise=True)
async def fetch_huggingface_models(limit: int = 15) -> list[dict[str, Any]]:
    settings = get_settings()
    headers = {"User-Agent": "BytePulse/1.0"}
    if settings.HUGGINGFACE_TOKEN:
        headers["Authorization"] = f"Bearer {settings.HUGGINGFACE_TOKEN}"

    params = {"sort": "lastModified", "direction": "-1", "limit": limit}
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.get("https://huggingface.co/api/models", params=params, headers=headers)
        resp.raise_for_status()
        data = resp.json()

    models = []
    for item in data:
        model_id = item.get("id")
        if not model_id:
            continue
        provider = model_id.split("/")[0] if "/" in model_id else "HuggingFace"
        last_modified = item.get("lastModified")
        release_date = datetime.now(timezone.utc)
        if last_modified:
            try:
                release_date = datetime.fromisoformat(last_modified.replace("Z", "+00:00"))
            except ValueError:
                pass

        models.append(
            {
                "name": model_id,
                "release_type": "ai_model",
                "provider": provider,
                "version": "latest",
                "category": item.get("pipeline_tag") or "ai-model",
                "summary": f"Hugging Face model {model_id} ({item.get('pipeline_tag') or 'general'}).",
                "official_url": f"https://huggingface.co/{model_id}",
                "release_date": release_date,
                "specs": {
                    "downloads": item.get("downloads"),
                    "likes": item.get("likes"),
                    "pipeline_tag": item.get("pipeline_tag"),
                    "tags": item.get("tags", [])[:10],
                },
            }
        )
    logger.info("huggingface_models_fetched", count=len(models))
    return models
