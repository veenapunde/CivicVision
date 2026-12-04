def get_sop_recommendation(
    category: str,
    title: str,
    description: str,
    priority: str,
    status: str
):
    text = " ".join([
        category or "",
        title or "",
        description or ""
    ]).lower()

    if any(word in text for word in ["road", "pothole", "footpath", "street"]):
        return {
            "sop_type": "Road & Infrastructure",
            "recommendation": "Inspect the reported location and assess the infrastructure damage.",
            "actions": [
                "Verify complaint location",
                "Inspect the reported infrastructure",
                "Capture photographic evidence",
                "Assign concerned department",
                "Schedule repair work"
            ],
            "priority_guidance": "High priority if there is a traffic or public safety risk.",
            "required_evidence": [
                "Complaint location",
                "Photographs",
                "Inspection report"
            ]
        }

    if any(word in text for word in ["garbage", "waste", "dump", "sanitation"]):
        return {
            "sop_type": "Waste Management",
            "recommendation": "Verify the waste accumulation and coordinate with the sanitation department.",
            "actions": [
                "Verify location",
                "Inspect waste accumulation",
                "Arrange waste collection",
                "Clean affected area",
                "Update complaint status"
            ],
            "priority_guidance": "High priority when there is a sanitation risk.",
            "required_evidence": [
                "Location",
                "Photographs",
                "Inspection report"
            ]
        }

    if any(word in text for word in ["water", "leakage", "leak", "pipeline", "drainage"]):
        return {
            "sop_type": "Water & Drainage",
            "recommendation": "Inspect the water or drainage infrastructure and identify the source of the issue.",
            "actions": [
                "Verify location",
                "Inspect pipeline or drainage system",
                "Identify source of leakage",
                "Repair damaged infrastructure",
                "Verify repair"
            ],
            "priority_guidance": "High priority for major leakage or flooding.",
            "required_evidence": [
                "Location",
                "Photographs",
                "Inspection report"
            ]
        }

    if any(word in text for word in ["electric", "electricity", "street light", "lamp", "light"]):
        return {
            "sop_type": "Electricity & Street Lighting",
            "recommendation": "Inspect the electrical infrastructure and coordinate repair.",
            "actions": [
                "Verify location",
                "Inspect electrical equipment",
                "Identify fault",
                "Repair or replace faulty component",
                "Verify functionality"
            ],
            "priority_guidance": "High priority when there is a public safety hazard.",
            "required_evidence": [
                "Location",
                "Photographs",
                "Inspection report"
            ]
        }

    if any(word in text for word in ["safety", "danger", "accident", "hazard"]):
        return {
            "sop_type": "Public Safety",
            "recommendation": "Assess the reported safety hazard and take appropriate preventive action.",
            "actions": [
                "Verify reported hazard",
                "Assess safety risk",
                "Take preventive measures",
                "Notify concerned department",
                "Complete corrective action"
            ],
            "priority_guidance": "High priority for immediate public safety risks.",
            "required_evidence": [
                "Location",
                "Photographs",
                "Safety inspection report"
            ]
        }

    return {
        "sop_type": "General Civic Grievance",
        "recommendation": "Review the complaint and route it to the appropriate department.",
        "actions": [
            "Verify complaint",
            "Identify concerned department",
            "Assign complaint",
            "Take corrective action",
            "Update complaint status"
        ],
        "priority_guidance": "Priority should be determined based on severity and public impact.",
        "required_evidence": [
            "Complaint details",
            "Location",
            "Supporting evidence"
        ]
    }