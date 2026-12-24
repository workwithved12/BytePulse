"""GitHub REST API connector for trending repositories and releases."""

from datetime import datetime, timedelta, timezone
from typing import Any, Optional

import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger("ingestion.github")


def _headers() -> dict[str, str]:
    settings = get_settings()
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "BytePulse/1.0",
    }
    if settings.GITHUB_TOKEN:
        headers["Authorization"] = f"Bearer {settings.GITHUB_TOKEN}"
    return headers


def compute_trend_score(stars: int, forks: int, created_at: Optional[datetime]) -> float:
    """Documented trend score: star velocity + fork engagement weighted by recency."""
    now = datetime.now(timezone.utc)
    age_days = max(1.0, (now - created_at).total_seconds() / 86400.0) if created_at else 30.0
    return round((stars + forks * 1.5) / (age_days ** 0.7), 2)


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=1, max=8), reraise=True)
async def fetch_github_trending_repos(
    language: Optional[str] = None,
    days_back: int = 14,
    limit: int = 20,
) -> list[dict[str, Any]]:
    since_date = (datetime.now(timezone.utc) - timedelta(days=days_back)).strftime("%Y-%m-%d")
    query = f"created:>{since_date} stars:>20"
    if language:
        query += f" language:{language}"

    params = {
        "q": query,
        "sort": "stars",
        "order": "desc",
        "per_page": min(limit, 50),
    }

    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.get(
            "https://api.github.com/search/repositories",
            params=params,
            headers=_headers(),
        )
        resp.raise_for_status()
        data = resp.json()

    repos = []
    for item in data.get("items", []):
        created_at = None
        if item.get("created_at"):
            created_at = datetime.fromisoformat(item["created_at"].replace("Z", "+00:00"))
        pushed_at = None
        if item.get("pushed_at"):
            pushed_at = datetime.fromisoformat(item["pushed_at"].replace("Z", "+00:00"))

        stars = item.get("stargazers_count", 0)
        forks = item.get("forks_count", 0)
        repos.append(
            {
                "github_id": item["id"],
                "full_name": item["full_name"],
                "description": item.get("description"),
                "html_url": item["html_url"],
                "language": item.get("language"),
                "stars_count": stars,
                "forks_count": forks,
                "open_issues_count": item.get("open_issues_count", 0),
                "topics": item.get("topics", []),
                "trend_score": compute_trend_score(stars, forks, created_at),
                "repo_created_at": created_at,
                "last_pushed_at": pushed_at,
            }
        )
    logger.info("github_repos_fetched", count=len(repos))
    return repos
