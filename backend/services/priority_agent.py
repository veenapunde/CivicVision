def calculate_priority(
    title="",
    description="",
    category="",
    classification_confidence=0
):
    text = " ".join([
        str(title or ""),
        str(description or ""),
        str(category or "")
    ]).lower()

    risk_score = 20
    reasons = []

    # High-risk keywords
    high_risk_keywords = [
        "accident",
        "danger",
        "emergency",
        "fire",
        "electric shock",
        "live wire",
        "open manhole",
        "gas leak",
        "collapsed",
        "flooded",
        "sewage overflow"
    ]

    # Medium-risk keywords
    medium_risk_keywords = [
        "pothole",
        "water leakage",
        "garbage",
        "broken street light",
        "street light",
        "drainage",
        "waterlogging",
        "damaged road",
        "fallen tree"
    ]

    matched_high = [
        keyword for keyword in high_risk_keywords
        if keyword in text
    ]

    matched_medium = [
        keyword for keyword in medium_risk_keywords
        if keyword in text
    ]

    # Risk calculation
    if matched_high:
        risk_score += 60
        reasons.append(
            f"High-risk issue detected: {', '.join(matched_high)}"
        )

    if matched_medium:
        risk_score += 30
        reasons.append(
            f"Moderate-risk issue detected: {', '.join(matched_medium)}"
        )

    # Category-based risk
    category_lower = str(category or "").lower()

    if "safety" in category_lower:
        risk_score += 20
        reasons.append("Public safety category")

    elif "electric" in category_lower:
        risk_score += 15
        reasons.append("Electricity-related issue")

    elif "water" in category_lower:
        risk_score += 10
        reasons.append("Water/drainage-related issue")

    # Classification confidence adjustment
    if classification_confidence:
        if classification_confidence < 50:
            reasons.append(
                "Classification confidence is relatively low"
            )

    # Keep score between 0 and 100
    risk_score = min(risk_score, 100)

    # Priority
    if risk_score >= 80:
        priority = "Critical"
    elif risk_score >= 60:
        priority = "High"
    elif risk_score >= 40:
        priority = "Medium"
    else:
        priority = "Low"

    if not reasons:
        reasons.append("No major risk indicators detected")

    return {
        "priority": priority,
        "risk_score": risk_score,
        "reasons": reasons,
        "matched_high_risk_keywords": matched_high,
        "matched_medium_risk_keywords": matched_medium
    }