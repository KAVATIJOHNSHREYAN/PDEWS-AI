import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import Base, SessionLocal, engine
from app.models.models import Alert, User
from app.services.dataset_generator import seed_database
from app.api.routes import (
    alerts,
    auth,
    dashboard,
    inventory,
    machines,
    maintenance,
    predictions,
    production,
    quality,
    reports,
    workforce,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(User).count() == 0:
            seed_database(db, limit_per_table=100)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=r"https://.*\.(onrender\.com|vercel\.app)",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(dashboard.router, prefix=settings.API_V1_STR)
app.include_router(machines.router, prefix=settings.API_V1_STR)
app.include_router(production.router, prefix=settings.API_V1_STR)
app.include_router(maintenance.router, prefix=settings.API_V1_STR)
app.include_router(inventory.router, prefix=settings.API_V1_STR)
app.include_router(quality.router, prefix=settings.API_V1_STR)
app.include_router(predictions.router, prefix=settings.API_V1_STR)
app.include_router(alerts.router, prefix=settings.API_V1_STR)
app.include_router(reports.router, prefix=settings.API_V1_STR)
app.include_router(workforce.router, prefix=settings.API_V1_STR)


@app.websocket("/ws/alerts")
async def websocket_alerts(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            db = SessionLocal()
            try:
                latest = (
                    db.query(Alert)
                    .filter(Alert.status == "Active")
                    .order_by(Alert.created_at.desc())
                    .limit(5)
                    .all()
                )
                payload = [
                    {
                        "id": a.id,
                        "alert_code": a.alert_code,
                        "title": a.title,
                        "severity": a.severity,
                    }
                    for a in latest
                ]
            finally:
                db.close()
            await websocket.send_json({"active_alerts": payload})
            await asyncio.sleep(10)
    except WebSocketDisconnect:
        pass


@app.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
    }


@app.get("/", tags=["Root"])
def root():
    return {
        "message": "AI-Enabled Production Disruption Early Warning System API",
        "docs": "/docs",
        "health": "/health",
    }
