"""CV Pipeline API endpoints."""
from fastapi import APIRouter
from app.cv_pipeline.pipeline import get_cv_pipeline_data

router = APIRouter()


@router.get("/tracking")
def tracking():
    """Get CV pipeline tracking data and detection summary."""
    return get_cv_pipeline_data()
