"""
Cricket Fielding Analytics & Heatmap System — FastAPI Backend
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os, pathlib

from app.routers import heatmap, performance, ml_insights, strategy, cv_pipeline

app = FastAPI(
    title="Cricket Fielding Analytics API",
    description="AI-powered fielding analytics, heatmaps, ML insights & strategy cards",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure static dir exists for generated images
STATIC_DIR = pathlib.Path(__file__).parent / "static"
STATIC_DIR.mkdir(exist_ok=True)
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

# Register routers
app.include_router(heatmap.router, prefix="/api/heatmap", tags=["Heatmap"])
app.include_router(performance.router, prefix="/api/performance", tags=["Performance"])
app.include_router(ml_insights.router, prefix="/api/ml", tags=["ML Insights"])
app.include_router(strategy.router, prefix="/api/strategy", tags=["Strategy"])
app.include_router(cv_pipeline.router, prefix="/api/cv", tags=["CV Pipeline"])


@app.get("/")
def root():
    return {"message": "Cricket Fielding Analytics API", "version": "1.0.0", "docs": "/docs"}


@app.on_event("startup")
async def startup_event():
    """Pre-generate data & train models on startup."""
    from app.data.synthetic_cv_data import generate_all_data
    from app.models.trainer import train_all_models
    from app.analytics.heatmap_generator import generate_heatmap_images

    print("[*] Generating synthetic CV & match data...")
    generate_all_data()
    print("[*] Training ML models...")
    train_all_models()
    print("[*] Generating heatmap images...")
    generate_heatmap_images()
    print("[OK] Backend ready!")
