from services.classification_agent import classify_complaint
from services.priority_agent import calculate_priority
from services.sop_agent import get_sop_recommendation


def process_complaint(
    title="",
    description="",
    category="",
    image_analysis=None
):
    # ---------------------------------
    # 1. Classification Agent
    # ---------------------------------
    classification = classify_complaint(
        title=title,
        description=description,
        category=category
    )

    # ---------------------------------
    # 2. Priority & Risk Agent
    # ---------------------------------
    priority = calculate_priority(
        title=title,
        description=description,
        category=classification["category"],
        classification_confidence=classification["confidence"]
    )

    # ---------------------------------
    # 3. Image Analysis Agent
    # ---------------------------------
    image_result = image_analysis or {
        "detected_issue": None,
        "confidence": None,
        "recommendation": None
    }

    # ---------------------------------
    # 4. SOP Recommendation Agent
    # ---------------------------------
    sop = get_sop_recommendation(
        title=title,
        description=description,
        category=classification["category"],
        priority=priority["priority"],
        status="Submitted"
    )

    # ---------------------------------
    # 5. Final AI Decision
    # ---------------------------------
    final_decision = {
        "category": classification["category"],
        "department": classification["department"],
        "priority": priority["priority"],
        "risk_score": priority["risk_score"],
        "classification_confidence": classification["confidence"],
        "image_issue": image_result.get("detected_issue"),
        "image_confidence": image_result.get("confidence"),
        "sop_recommendation": sop
    }

    return {
        "classification": classification,
        "priority_risk": priority,
        "image_analysis": image_result,
        "sop": sop,
        "final_decision": final_decision
    }