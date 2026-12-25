"""BytePulse FastAPI application entrypoint."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.logging import configure_logging

settings = get_settings()
configure_logging(debug=settings.DEBUG)


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(
    title="BYTEPULSE API",
    description="Global Technology Intelligence Platform API",
    version="1.0.0",
    lifespan=lifespan,
)

allowed_origins = list(
    dict.fromkeys([*settings.cors_origins_list, "https://bytepulse-alpha.vercel.app"])
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

app.include_router(api_router)


@app.get("/health", tags=["health"])
async def health_check():
    return {"status": "ok", "service": "bytepulse-api"}
