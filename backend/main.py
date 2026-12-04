from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database.database import engine, Base
from routes.auth import router as auth_router
from routes.image_analysis import router as image_analysis_router
from routes.notifications import router as notifications_router
# Apne backend/routes/ folder ke baaki routers ko yahan active karein:
from routes.complaints import router as complaints_router
from routes.sla import router as sla_router
from routes.orchestrator import router as orchestrator_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="CivicVision API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://civic-vision-alpha.vercel.app",
    ],
    allow_origin_regex=r"https://civic-vision.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(image_analysis_router)
app.include_router(notifications_router)
app.include_router(complaints_router)
app.include_router(sla_router)
app.include_router(orchestrator_router)

@app.get("/")
def health_check():
    return {"status": "ok", "message": "CivicVision backend is running"}