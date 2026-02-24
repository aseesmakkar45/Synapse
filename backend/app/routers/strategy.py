"""Strategy card API endpoints."""
from fastapi import APIRouter
from app.strategy.card_generator import generate_strategy_cards

router = APIRouter()


@router.get("/cards")
def get_cards():
    """Get auto-generated fielding strategy cards."""
    return generate_strategy_cards()
