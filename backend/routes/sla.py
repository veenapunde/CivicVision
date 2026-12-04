from fastapi import APIRouter
from pydantic import BaseModel

from services.sla_agent import check_sla


router = APIRouter(
    prefix="/ai/sla",
    tags=["AI SLA Watchdog Agent"]
)


class SLARequest(BaseModel):
    created_at: str
    sla_deadline: str
    priority: str = "Medium"


@router.post("/")
def sla_check(request: SLARequest):

    result = check_sla(
        created_at=request.created_at,
        sla_deadline=request.sla_deadline,
        priority=request.priority
    )

    return {
        "success": True,
        "agent": "SLA Watchdog Agent",
        "result": result
    }