"""Export all SQLAlchemy models for Alembic and application use."""

from app.models.article import Article, ArticleEmbedding, ArticleTopic, Topic
from app.models.assistant import ChatMessage, ChatThread
from app.models.engagement import Bookmark, Notification
from app.models.release import TechnologyRelease
from app.models.repository import Repository, RepositorySnapshot
from app.models.source import IngestionRun, Source
from app.models.user import User, UserInterest

__all__ = [
    "User",
    "UserInterest",
    "Source",
    "IngestionRun",
    "Article",
    "Topic",
    "ArticleTopic",
    "ArticleEmbedding",
    "TechnologyRelease",
    "Repository",
    "RepositorySnapshot",
    "Bookmark",
    "Notification",
    "ChatThread",
    "ChatMessage",
]
