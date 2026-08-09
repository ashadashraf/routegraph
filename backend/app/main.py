from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.eligibility import router as eligibility_router
from app.db.cognodb import CognoDB


db = CognoDB()


@asynccontextmanager
async def lifespan(app: FastAPI):
    db.verify_connectivity()
    yield
    db.close()


app = FastAPI(
    title="RouteGraph",
    description="Graph-Based Mobility Eligibility & Dispatch Intelligence",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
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
    db.verify_connectivity()

    return {
        "status": "ok",
        "database": "cognodb",
    }