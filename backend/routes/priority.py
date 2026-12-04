from fastapi import APIRouter
from pydantic import BaseModel

from services.priority_agent import calculate_priority


router = APIRouter(
    prefix="/ai/priority",
    tags=["AI Priority & Risk Agent"]
)


class PriorityRequest(BaseModel):
    title: str = ""
    description: str = ""
    category: str = ""
    classification_confidence: float = 0


@router.post("/")
def priority_analysis(request: PriorityRequest):

    result = calculate_priority(
        title=request.title,
        description=request.description,
        category=request.category,
        classification_confidence=request.classification_confidence
    )

    return {
        "success": True,
        "agent": "Priority & Risk Agent",
        "result": result
    }