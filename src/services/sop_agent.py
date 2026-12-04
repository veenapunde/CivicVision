def get_sop_recommendation(
    category: str,
    title: str,
    description: str,
    priority: str,
    status: str
):
    category_lower = (category or "").lower()
    title_lower = (title or "").lower()
    description_lower = (description or "").lower()

    text = (
        category_lower
        + " "
        + title_lower
        + " "
        + description_lower
    )

    # Road & Infrastructure
    if (
        "road" in text
        or "pothole" in text
        or "footpath" in text
        or "street" in text
    ):
        return {
            "sop_type": "Road & Infrastructure",
            "recommendation": "Inspect the reported location and assess the road or infrastructure damage.",
            "actions": [
                "Verify the complaint location",
                "Inspect the reported infrastructure",
                "Capture photographic evidence",
                "Assign the issue to the concerned department",
                "Schedule repair work"
            ],
            "priority_guidance": "High priority if the issue creates a traffic or public safety risk.",
            "required_evidence": [
                "Complaint location",
                "Photographs",
                "Inspection report"
            ]
        }

    # Waste Management
    if (
        "garbage" in text
        or "waste" in text
        or "dump" in text
        or "sanitation" in text
    ):
        return {
            "sop_type": "Waste Management",
            "recommendation": "Verify the waste accumulation and coordinate with the sanitation department.",
            "actions": [
                "Verify the reported location",
                "Inspect the waste accumulation",
                "Arrange waste collection",
                "Clean and sanitize the affected area",
                "Update complaint status"
            ],
            "priority_guidance": "High priority when waste creates a health or sanitation risk.",
            "required_evidence": [
                "Location",
                "Photographs",
                "Sanitation inspection report"
            ]
        }

    # Water & Drainage
    if (
        "water" in text
        or "leakage" in text
        or "leak" in text
        or "pipeline" in text
        or "drainage" in text
    ):
        return {
            "sop_type": "Water & Drainage",
            "recommendation": "Inspect the water or drainage infrastructure and identify the source of the issue.",
            "actions": [
                "Verify the reported location",
                "Inspect pipeline or drainage system",
                "Identify the source of leakage",
                "Repair the damaged infrastructure",
                "Verify the repair"
            ],
            "priority_guidance": "High priority for major leakage, flooding, or water contamination risks.",
            "required_evidence": [
                "Location",
                "Photographs",
                "Inspection report"
            ]
        }

    # Electricity & Street Lighting
    if (
        "electric" in text
        or "electricity" in text
        or "street light" in text
        or "lamp" in text
        or "light" in text
    ):
        return {
            "sop_type": "Electricity & Street Lighting",
            "recommendation": "Inspect the electrical infrastructure or streetlight and coordinate repair.",
            "actions": [
                "Verify the location",
                "Inspect the electrical equipment",
                "Identify the fault",
                "Repair or replace the faulty component",
                "Verify functionality"
            ],
            "priority_guidance": "High priority when the issue creates a public safety hazard.",
            "required_evidence": [
                "Location",
                "Photographs",
                "Inspection report"
            ]
        }

    # Public Safety
    if (
        "safety" in text
        or "danger" in text
        or "accident" in text
        or "hazard" in text
    ):
        return {
            "sop_type": "Public Safety",
            "recommendation": "Immediately assess the reported safety hazard and take appropriate preventive action.",
            "actions": [
                "Verify the reported hazard",
                "Assess the public safety risk",
                "Take immediate preventive measures",
                "Notify the concerned department",
                "Complete corrective action"
            ],
            "priority_guidance": "High priority because the complaint may involve immediate public safety risks.",
            "required_evidence": [
                "Location",
                "Photographs",
                "Safety inspection report"
            ]
        }

    # General Civic Grievance
    return {
        "sop_type": "General Civic Grievance",
        "recommendation": "Review the complaint and route it to the appropriate department.",
        "actions": [
            "Verify the complaint",
            "Identify the concerned department",
            "Assign the complaint",
            "Take corrective action",
            "Update the complaint status"
        ],
        "priority_guidance": "Priority should be determined based on severity and public impact.",
        "required_evidence": [
            "Complaint details",
            "Location",
            "Supporting evidence"
        ]
    }