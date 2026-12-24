# BYTEPULSE Production Deployment Guide

## 1. PostgreSQL Setup (with pgvector)
Provision a managed PostgreSQL 16+ database (e.g. Supabase, Neon, RDS, or Railway Postgres) and enable the `pgvector` extension:
```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

## 2. Redis Setup
Provision a managed Redis instance (e.g. Upstash, Railway Redis, or Redis Cloud) for Celery broker and result backend.

## 3. Environment Configuration
Copy `.env.example` to `.env` and configure:
- `SECRET_KEY`: 32+ character random secret.
- `DATABASE_URL` & `DATABASE_SYNC_URL`: PostgreSQL connection strings.
- `REDIS_URL`, `CELERY_BROKER_URL`, `CELERY_RESULT_BACKEND`: Redis URLs.
- `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL`, `EMBEDDING_MODEL`: OpenAI-compatible AI provider.
- `GITHUB_TOKEN`, `HUGGINGFACE_TOKEN`: Optional API tokens for higher rate limits.
- `CORS_ORIGINS`: Comma-separated allowed frontend origins (e.g. `https://bytepulse.vercel.app`).

## 4. Database Migration
Run Alembic migrations before starting the API:
```bash
cd backend
alembic upgrade head
```

## 5. Backend API Deployment (Render / Railway / Docker)
Build from `backend/Dockerfile` and run:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000
```
Health check endpoint: `GET /health`

## 6. Background Worker & Scheduler (Separate Processes)
- **Celery Worker**:
  ```bash
  celery -A app.workers.celery_app worker --loglevel=info --concurrency=4
  ```
- **Celery Beat**:
  ```bash
  celery -A app.workers.celery_app beat --loglevel=info
  ```

## 7. Frontend Deployment (Vercel)
1. Import `frontend/` into Vercel.
2. Set `NEXT_PUBLIC_API_URL=https://your-backend-domain.com/api/v1`.
3. Deploy.
