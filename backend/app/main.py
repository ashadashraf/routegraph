from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.eligibility import router as eligibility_router
from app.core.config import get_settings
from app.db.cognodb import close_db, get_db


settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    get_db().verify_connectivity()

    try:
        yield

    finally:
        close_db()


app = FastAPI(
    title="RouteGraph",
    description="Graph-Based Mobility Eligibility & Dispatch Intelligence",
    version="0.1.0",
    lifespan=lifespan,
)

cors_origins = settings.cors_origins
allow_all = "*" in cors_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if allow_all else cors_origins,
    allow_credentials=not allow_all,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(eligibility_router)


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "routegraph",
    }


@app.get("/health/database")
def database_health_check():
    get_db().verify_connectivity()

    return {
        "status": "ok",
        "database": "cognodb",
    }
