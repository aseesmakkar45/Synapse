"""Performance metrics API endpoints."""
from fastapi import APIRouter
from app.analytics.metrics import compute_fielding_metrics

router = APIRouter()


@router.get("/metrics")
def get_metrics():
    """Get comprehensive fielding performance metrics."""
    return compute_fielding_metrics()
