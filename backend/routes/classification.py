# backend/routes/classification.py

from fastapi import APIRouter
from pydantic import BaseModel

from services.classification_agent import classify_complaint


router = APIRouter(
    prefix="/ai/classification",
    tags=["AI Classification Agent"]
)


# ============================================================
# REQUEST MODEL
# ============================================================

class ClassificationRequest(BaseModel):

    title: str = ""

    description: str = ""

    category: str = ""


# ============================================================
# CLASSIFICATION ENDPOINT
# ============================================================

@router.post("/")
def classify(request: ClassificationRequest):

    result = classify_complaint(
        title=request.title,
        description=request.description,
        category=request.category
    )

    return {
        "success": True,
        "agent": "Classification Agent",
        "result": result
    }