from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

from services.orchestrator import process_complaint


router = APIRouter(
    prefix="/ai/orchestrator",
    tags=["AI Orchestrator"]
)


class OrchestratorRequest(BaseModel):
    title: str = ""
    description: str = ""
    category: str = ""

    image_analysis: Optional[dict] = None


@router.post("/")
def run_orchestrator(request: OrchestratorRequest):

    result = process_complaint(
        title=request.title,
        description=request.description,
        category=request.category,
        image_analysis=request.image_analysis
    )

    return {
        "success": True,
        "agent": "CivicVision AI Orchestrator",
        "result": result
    }