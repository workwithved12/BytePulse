# BYTEPULSE — Stay Ahead of Technology

**BYTEPULSE** is a global technology intelligence platform that discovers, verifies, categorizes, summarizes, and presents updates across AI models, programming languages, frameworks, GitHub trending repositories, and arXiv research papers.

## Architecture
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, TanStack Query, React Hook Form, Zod, Lucide Icons.
- **Backend**: Python 3.12+, FastAPI, SQLAlchemy 2 (async), Alembic, Pydantic.
- **Database & Cache**: PostgreSQL + `pgvector`, Redis.
- **Background Jobs**: Celery + Celery Beat.
- **AI / RAG**: OpenAI-compatible LLM & Embeddings with grounded source citations.

## Local Development

### 1. Start Infrastructure (Docker)
```bash
cp .env.example .env
docker compose up -d postgres redis
```

### 2. Backend
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 4. Run Tests
```bash
cd backend
PYTHONPATH=. .venv/bin/pytest -v
```

## Optional AI Configuration
`LLM_API_KEY` is **optional**. When left empty, BytePulse starts and runs normally with:
- **Working without an AI API**: RSS news ingestion (with original titles, descriptions, source links, and publication dates), GitHub trending repository tracking, Hugging Face model tracking, arXiv paper ingestion, PostgreSQL storage & retrieval, dashboard, search, filters, bookmarks, authentication, and the admin panel.
- **Requires `LLM_API_KEY`**: AI article summarization, vector embeddings generation, and RAG chat in the AI Assistant.

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for production deployment instructions.
