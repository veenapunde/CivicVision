from datetime import datetime


def check_sla(
    created_at,
    sla_deadline,
    priority="Medium"
):
    """
    Check complaint SLA status.
    """

    now = datetime.now()

    # Convert strings to datetime if required
    if isinstance(created_at, str):
        created_at = datetime.fromisoformat(created_at)

    if isinstance(sla_deadline, str):
        sla_deadline = datetime.fromisoformat(sla_deadline)

    # Calculate remaining time
    remaining_seconds = (
        sla_deadline - now
    ).total_seconds()

    # ---------------------------------
    # SLA Breached
    # ---------------------------------
    if remaining_seconds <= 0:

        escalation_level = "Level 2"

        if priority == "Critical":
            escalation_level = "Level 3"

        elif priority == "High":
            escalation_level = "Level 2"

        return {
            "sla_status": "Breached",
            "remaining_hours": 0,
            "escalation_required": True,
            "escalation_level": escalation_level,
            "message": "SLA deadline has been exceeded."
        }

    # ---------------------------------
    # Remaining hours
    # ---------------------------------
    remaining_hours = round(
        remaining_seconds / 3600,
        2
    )

    # ---------------------------------
    # Near deadline
    # ---------------------------------
    if remaining_hours <= 2:

        escalation_level = "Level 1"

        if priority in ["High", "Critical"]:
            escalation_level = "Level 2"

        return {
            "sla_status": "Near Deadline",
            "remaining_hours": remaining_hours,
            "escalation_required": True,
            "escalation_level": escalation_level,
            "message": "Complaint is approaching its SLA deadline."
        }

    # ---------------------------------
    # Within SLA
    # ---------------------------------
    return {
        "sla_status": "Within SLA",
        "remaining_hours": remaining_hours,
        "escalation_required": False,
        "escalation_level": None,
        "message": "Complaint is within the SLA."
    }