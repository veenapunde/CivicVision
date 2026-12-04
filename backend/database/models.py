from sqlalchemy import Column, Integer, String, Text, Float, DateTime
from datetime import datetime

from .database import Base


# ============================================================
# USER MODEL
# ============================================================

class User(Base):

    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    name = Column(
        String(150),
        nullable=False
    )

    email = Column(
        String(255),
        unique=True,
        index=True,
        nullable=False
    )

    password = Column(
        String(255),
        nullable=False
    )

    role = Column(
        String(50),
        default="citizen",
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )


# ============================================================
# COMPLAINT MODEL
# ============================================================

class Complaint(Base):

    __tablename__ = "complaints"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    complaint_id = Column(
        String(50),
        unique=True,
        index=True,
        nullable=False
    )

    # ========================================================
    # OWNERSHIP / ASSIGNMENT
    # ========================================================

    # Citizen who submitted the complaint
    citizen_id = Column(
        Integer,
        nullable=True,
        index=True
    )

    # Officer currently responsible for the complaint
    assigned_officer_id = Column(
        Integer,
        nullable=True,
        index=True
    )

    category = Column(
        String(100),
        nullable=False
    )

    title = Column(
        String(255),
        nullable=False
    )

    description = Column(
        Text,
        nullable=False
    )

    location = Column(
        String(255),
        nullable=False
    )

    status = Column(
        String(50),
        default="Submitted"
    )

    priority = Column(
        String(50),
        default="Medium"
    )

    priority_score = Column(
        Float,
        default=0
    )

    department = Column(
        String(150),
        default="Pending AI Classification"
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    # ========================================================
    # SLA FIELDS
    # ========================================================

    assigned_at = Column(
        DateTime,
        nullable=True
    )

    sla_deadline = Column(
        DateTime,
        nullable=True
    )

    resolved_at = Column(
        DateTime,
        nullable=True
    )

    # ========================================================
    # LOCATION FIELDS
    # ========================================================

    latitude = Column(
        Float,
        nullable=True
    )

    longitude = Column(
        Float,
        nullable=True
    )


# ============================================================
# NOTIFICATION MODEL
# ============================================================

class Notification(Base):

    __tablename__ = "notifications"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    complaint_id = Column(
        String(50),
        nullable=True
    )

    recipient_role = Column(
        String(50),
        nullable=False
    )

    title = Column(
        String(255),
        nullable=False
    )

    message = Column(
        Text,
        nullable=False
    )

    notification_type = Column(
        String(100),
        nullable=False
    )

    is_read = Column(
        Integer,
        default=0
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )