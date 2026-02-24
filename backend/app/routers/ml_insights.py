"""ML Insights API endpoints."""
from fastapi import APIRouter
from app.models.trainer import get_ml_results

router = APIRouter()


@router.get("/results")
def ml_results():
    """Get all ML model training results and predictions."""
    return get_ml_results()


@router.get("/clusters")
def clusters():
    """Get KMeans clustering results."""
    results = get_ml_results()
    return results.get("clustering", {})


@router.get("/predictions")
def predictions():
    """Get catch probability and zone leakage predictions."""
    results = get_ml_results()
    return {
        "catch_probability": results.get("catch_probability", {}),
        "zone_leakage": results.get("zone_leakage", {}),
        "speed_estimation": results.get("speed_estimation", {}),
        "throw_velocity": results.get("throw_velocity", {}),
    }


@router.get("/placement")
def field_placement():
    """Get optimal field placement recommendations from XGBoost."""
    results = get_ml_results()
    return results.get("field_placement", {})
