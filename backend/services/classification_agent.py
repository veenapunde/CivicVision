# CivicVision Classification Agent


CLASSIFICATION_RULES = {

    "Road & Infrastructure": {
        "keywords": [
            "pothole",
            "road",
            "roads",
            "street",
            "footpath",
            "pavement",
            "bridge",
            "traffic",
            "road damage",
            "broken road",
            "damaged road"
        ],
        "department": "Public Works Department"
    },

    "Waste Management": {
        "keywords": [
            "garbage",
            "waste",
            "trash",
            "dustbin",
            "bin",
            "litter",
            "dump",
            "dumping",
            "dirty",
            "garbage collection"
        ],
        "department": "Municipal Waste Management"
    },

    "Water & Drainage": {
        "keywords": [
            "water",
            "water leakage",
            "leakage",
            "pipeline",
            "pipe",
            "drain",
            "drainage",
            "sewage",
            "sewer",
            "flood",
            "flooded",
            "waterlogging",
            "overflow"
        ],
        "department": "Water Supply & Drainage Department"
    },

    "Electricity & Street Lighting": {
        "keywords": [
            "electricity",
            "electric",
            "power",
            "street light",
            "streetlight",
            "light",
            "lamp",
            "transformer",
            "wire",
            "electric pole",
            "pole"
        ],
        "department": "Electricity & Street Lighting Department"
    },

    "Public Safety": {
        "keywords": [
            "accident",
            "danger",
            "unsafe",
            "security",
            "crime",
            "emergency",
            "hazard",
            "open manhole",
            "broken signal",
            "traffic signal"
        ],
        "department": "Public Safety Department"
    },

    "General Civic Grievance": {
        "keywords": [
            "public",
            "municipality",
            "municipal",
            "civic",
            "government",
            "complaint",
            "issue",
            "problem"
        ],
        "department": "Municipal Administration"
    }
}


def classify_complaint(
    title="",
    description="",
    category=""
):

    text = " ".join([
        str(title or ""),
        str(description or ""),
        str(category or "")
    ]).lower()

    best_category = "General Civic Grievance"
    best_department = "Municipal Administration"
    best_score = 0
    best_keywords = []

    for issue_category, rule in CLASSIFICATION_RULES.items():

        matched_keywords = []

        for keyword in rule["keywords"]:

            if keyword.lower() in text:
                matched_keywords.append(keyword)

        score = len(matched_keywords)

        if score > best_score:

            best_score = score
            best_category = issue_category
            best_department = rule["department"]
            best_keywords = matched_keywords

    if best_score == 0:
        confidence = 40

    elif best_score == 1:
        confidence = 70

    elif best_score == 2:
        confidence = 85

    else:
        confidence = min(
            95,
            85 + (best_score - 2) * 3
        )

    return {
        "category": best_category,
        "department": best_department,
        "confidence": confidence,
        "matched_keywords": best_keywords
    }