

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database.database import get_db
from database.models import Notification


router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)


# ============================================================
# GET ALL NOTIFICATIONS
# ============================================================

@router.get("/")
def get_notifications(
    db: Session = Depends(get_db)
):

    notifications = (
        db.query(Notification)
        .order_by(Notification.created_at.desc())
        .all()
    )

    return notifications


# ============================================================
# GET NOTIFICATIONS BY ROLE
# ============================================================

@router.get("/{role}")
def get_notifications_by_role(
    role: str,
    db: Session = Depends(get_db)
):

    notifications = (
        db.query(Notification)
        .filter(
            Notification.recipient_role == role
        )
        .order_by(
            Notification.created_at.desc()
        )
        .all()
    )

    return notifications


# ============================================================
# MARK NOTIFICATION AS READ
# ============================================================

@router.patch("/{notification_id}/read")
def mark_notification_read(
    notification_id: int,
    db: Session = Depends(get_db)
):

    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id
        )
        .first()
    )

    if not notification:

        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    notification.is_read = 1

    db.commit()
    db.refresh(notification)

    return {
        "message": "Notification marked as read",
        "notification": notification
    }


# ============================================================
# MARK ALL NOTIFICATIONS AS READ
# ============================================================

@router.patch("/read-all/{role}")
def mark_all_notifications_read(
    role: str,
    db: Session = Depends(get_db)
):

    notifications = (
        db.query(Notification)
        .filter(
            Notification.recipient_role == role,
            Notification.is_read == 0
        )
        .all()
    )

    for notification in notifications:
        notification.is_read = 1

    db.commit()

    return {
        "message": "All notifications marked as read",
        "count": len(notifications)
    }


# ============================================================
# CREATE TEST NOTIFICATION
# ============================================================

@router.post("/test")
def create_test_notification(
    db: Session = Depends(get_db)
):

    notification = Notification(

        complaint_id="CV-2026-00014",

        recipient_role="citizen",

        title="Complaint Update",

        message="Your complaint status has been updated.",

        notification_type="Status Update",

        is_read=0
    )

    db.add(notification)

    db.commit()

    db.refresh(notification)

    return notification