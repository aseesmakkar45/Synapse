"""Heatmap API endpoints."""
from fastapi import APIRouter
from app.analytics.heatmap_generator import get_heatmap_data

router = APIRouter()


@router.get("/data")
def heatmap_data():
    """Get heatmap metadata, image URLs, and zone analytics."""
    return get_heatmap_data()
