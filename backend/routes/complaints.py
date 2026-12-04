from services.sop_agent import get_sop_recommendation
from services.orchestrator import process_complaint

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta

from database.database import get_db
from database.models import Complaint, User

from schemas.complaint import (
    ComplaintCreate,
    ComplaintResponse,
    ComplaintStatusUpdate
)

from dependencies.auth import (
    require_roles,
    get_current_user_from_db
)


router = APIRouter(
    prefix="/complaints",
    tags=["Complaints"]
)


# ============================================================
# HELPER - NORMALIZE USER ROLE
# ============================================================

def get_role_value(user):

    """
    Normalize user's role safely.

    Supports:
    - "citizen"
    - "officer"
    - "admin"
    - SQLAlchemy Enum
    - Python Enum
    - "UserRole.citizen"
    """

    role = getattr(user, "role", "")

    # Enum value
    if hasattr(role, "value"):
        role = role.value

    # Enum name
    elif hasattr(role, "name"):
        role = role.name

    role = str(role).strip().lower()

    # Handle values such as:
    # UserRole.citizen
    # UserRole.officer
    # UserRole.admin

    if "." in role:
        role = role.split(".")[-1]

    return role


# ============================================================
# SLA HOURS
# ============================================================

def get_sla_hours(priority):

    if priority == "Critical":

        return 12

    elif priority == "High":

        return 24

    elif priority == "Medium":

        return 48

    elif priority == "Low":

        return 72

    return 48


# ============================================================
# CREATE COMPLAINT
# CITIZEN ONLY
#
# AI PIPELINE
#
# Complaint
#     ↓
# Classification Agent
#     ↓
# Priority & Risk Agent
#     ↓
# Image Analysis Result
#     ↓
# SOP Recommendation Agent
#     ↓
# Final AI Decision
#     ↓
# Save Complaint
# ============================================================

@router.post(
    "/",
    response_model=ComplaintResponse
)
def create_complaint(

    complaint: ComplaintCreate,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        require_roles("citizen")
    )

):

    # ========================================================
    # 1. GENERATE COMPLAINT ID
    # ========================================================

    count = db.query(Complaint).count() + 1

    complaint_id = f"CV-2026-{count:05d}"


    # ========================================================
    # 2. RUN CIVICVISION AI ORCHESTRATOR
    # ========================================================

    try:

        ai_result = process_complaint(

            title=complaint.title,

            description=complaint.description,

            category=complaint.category,

            # IMPORTANT:
            # Pass Image Analysis Agent result
            # into the Orchestrator

            image_analysis=complaint.image_analysis

        )

    except Exception as e:

        print(
            "AI ORCHESTRATOR ERROR:",
            repr(e)
        )

        raise HTTPException(

            status_code=500,

            detail={
                "message": "AI complaint analysis failed",
                "error": str(e)
            }

        )


    # ========================================================
    # 3. EXTRACT CLASSIFICATION RESULT
    # ========================================================

    classification = ai_result["classification"]

    priority_result = ai_result["priority_risk"]


    # ========================================================
    # CLASSIFICATION
    # ========================================================

    ai_category = classification["category"]

    ai_department = classification["department"]


    # ========================================================
    # PRIORITY / RISK
    # ========================================================

    ai_priority = priority_result["priority"]

    ai_risk_score = priority_result["risk_score"]


    # ========================================================
    # IMAGE ANALYSIS RESULT
    # ========================================================

    image_result = ai_result.get(
        "image_analysis"
    )

    print(
        "IMAGE ANALYSIS RESULT:",
        image_result
    )


    # ========================================================
    # SOP RESULT
    # ========================================================

    sop_result = ai_result.get(
        "sop"
    )

    print(
        "SOP RECOMMENDATION:",
        sop_result
    )


    # ========================================================
    # 4. CREATE COMPLAINT
    # ========================================================

    new_complaint = Complaint(

        complaint_id=complaint_id,


        # ====================================================
        # AI CLASSIFICATION
        # ====================================================

        category=ai_category,

        title=complaint.title,

        description=complaint.description,

        location=complaint.location,


        # ====================================================
        # LOCATION COORDINATES
        # ====================================================

        latitude=complaint.latitude,

        longitude=complaint.longitude,


        # ====================================================
        # RBAC
        # ====================================================

        citizen_id=current_user.id,


        # ====================================================
        # AI PRIORITY
        # ====================================================

        priority=ai_priority,

        priority_score=ai_risk_score,


        # ====================================================
        # AI DEPARTMENT
        # ====================================================

        department=ai_department,


        # ====================================================
        # DEFAULT STATUS
        # ====================================================

        status="Submitted",

        created_at=datetime.utcnow()

    )


    # ========================================================
    # 5. SAVE COMPLAINT
    # ========================================================

    db.add(new_complaint)

    db.commit()

    db.refresh(new_complaint)


    # ========================================================
    # 6. LOG COMPLETE AI DECISION
    # ========================================================

    print(
        "================================================"
    )

    print(
        "        CIVICVISION AI ORCHESTRATOR"
    )

    print(
        "================================================"
    )

    print(
        f"Complaint ID      : {complaint_id}"
    )

    print(
        f"Category          : {ai_category}"
    )

    print(
        f"Department        : {ai_department}"
    )

    print(
        f"Priority          : {ai_priority}"
    )

    print(
        f"Risk Score        : {ai_risk_score}"
    )

    print(
        f"Classification AI : "
        f"{classification['confidence']}%"
    )

    if image_result:

        print(
            f"Image Issue       : "
            f"{image_result.get('detected_issue')}"
        )

        print(
            f"Image Confidence  : "
            f"{image_result.get('confidence')}"
        )

    print(
        "================================================"
    )


    return new_complaint


# ============================================================
# GET COMPLAINTS
#
# CITIZEN  -> own complaints
# OFFICER  -> assigned complaints
# ADMIN    -> all complaints
# ============================================================

@router.get("/")
def get_complaints(

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user_from_db
    )

):

    # ========================================================
    # NORMALIZE ROLE
    # ========================================================

    user_role = get_role_value(
        current_user
    )


    print(
        f"GET /complaints/ -> "
        f"user_id={current_user.id}, "
        f"role={repr(current_user.role)}, "
        f"normalized_role={user_role!r}"
    )


    # ========================================================
    # CITIZEN
    # ========================================================

    if user_role == "citizen":

        complaints = (

            db.query(Complaint)

            .filter(
                Complaint.citizen_id ==
                current_user.id
            )

            .all()

        )

        return complaints


    # ========================================================
    # OFFICER
    # ========================================================

    elif user_role == "officer":

        complaints = (

            db.query(Complaint)

            .filter(
                Complaint.assigned_officer_id ==
                current_user.id
            )

            .all()

        )

        return complaints


    # ========================================================
    # ADMIN
    # ========================================================

    elif user_role == "admin":

        complaints = (

            db.query(Complaint)

            .all()

        )

        return complaints


    # ========================================================
    # UNKNOWN ROLE
    # ========================================================

    raise HTTPException(

        status_code=403,

        detail=f"Invalid user role: {user_role}"

    )


# ============================================================
# PUBLIC COMPLAINT DATA
#
# Used by:
# - Public Dashboard
# - Heatmap
#
# NO LOGIN REQUIRED
# ============================================================

@router.get("/public")
def get_public_complaints(

    db: Session = Depends(get_db)

):

    complaints = (

        db.query(Complaint)

        .all()

    )


    public_data = []


    for complaint in complaints:

        public_data.append({

            "complaint_id":
                complaint.complaint_id,

            "category":
                complaint.category,

            "title":
                complaint.title,

            "location":
                complaint.location,

            "status":
                complaint.status,

            "priority":
                complaint.priority,

            "department":
                complaint.department,

            "latitude":
                complaint.latitude,

            "longitude":
                complaint.longitude,

            "created_at":
                complaint.created_at

        })


    return public_data



# ============================================================
# GET SINGLE COMPLAINT
#
# Used by:
# - Citizen Complaint Details
# - Officer Complaint Details
# - Admin Complaint Details
#
# RBAC:
# Citizen -> own complaint only
# Officer -> assigned complaint only
# Admin -> any complaint
# ============================================================

@router.get(
    "/{complaint_id}",
    response_model=ComplaintResponse
)
def get_single_complaint(

    complaint_id: str,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        get_current_user_from_db
    )

):

    # ========================================================
    # FIND COMPLAINT
    # ========================================================

    complaint = (

        db.query(Complaint)

        .filter(
            Complaint.complaint_id == complaint_id
        )

        .first()

    )

    # ========================================================
    # COMPLAINT NOT FOUND
    # ========================================================

    if not complaint:

        raise HTTPException(

            status_code=404,

            detail="Complaint not found"

        )

    # ========================================================
    # NORMALIZE USER ROLE
    # ========================================================

    user_role = get_role_value(
        current_user
    )

    # ========================================================
    # CITIZEN
    # Only own complaint
    # ========================================================

    if user_role == "citizen":

        if complaint.citizen_id != current_user.id:

            raise HTTPException(

                status_code=403,

                detail="You can access only your own complaints"

            )

    # ========================================================
    # OFFICER
    # Only assigned complaints
    # ========================================================

    elif user_role == "officer":

        if complaint.assigned_officer_id != current_user.id:

            raise HTTPException(

                status_code=403,

                detail="You can access only complaints assigned to you"

            )

    # ========================================================
    # ADMIN
    # Admin can access any complaint
    # ========================================================

    elif user_role == "admin":

        pass

    # ========================================================
    # INVALID ROLE
    # ========================================================

    else:

        raise HTTPException(

            status_code=403,

            detail=f"Invalid user role: {user_role}"

        )

    # ========================================================
    # RETURN COMPLAINT
    # ========================================================

    return complaint


# ============================================================
# UPDATE COMPLAINT STATUS
#
# OFFICER -> assigned complaints only
# ADMIN    -> any complaint
# ============================================================

@router.patch(
    "/{complaint_id}/status",
    response_model=ComplaintResponse
)
def update_complaint_status(

    complaint_id: str,

    status_update: ComplaintStatusUpdate,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        require_roles(
            "officer",
            "admin"
        )
    )

):

    # ========================================================
    # FIND COMPLAINT
    # ========================================================

    complaint = (

        db.query(Complaint)

        .filter(
            Complaint.complaint_id ==
            complaint_id
        )

        .first()

    )


    if not complaint:

        raise HTTPException(

            status_code=404,

            detail="Complaint not found"

        )


    # ========================================================
    # NORMALIZE ROLE
    # ========================================================

    user_role = get_role_value(
        current_user
    )


    # ========================================================
    # OFFICER ACCESS CHECK
    # ========================================================

    if user_role == "officer":

        if (
            complaint.assigned_officer_id
            != current_user.id
        ):

            raise HTTPException(

                status_code=403,

                detail=
                "You can update only complaints assigned to you"

            )


    # ========================================================
    # ALLOWED STATUSES
    # ========================================================

    allowed_statuses = [

        "Submitted",

        "Assigned",

        "In Progress",

        "Under Review",

        "Resolved"

    ]


    if status_update.status not in allowed_statuses:

        raise HTTPException(

            status_code=400,

            detail={

                "message":
                    "Invalid status",

                "allowed_statuses":
                    allowed_statuses

            }

        )


    # ========================================================
    # UPDATE STATUS
    # ========================================================

    complaint.status = (
        status_update.status
    )


    now = datetime.utcnow()


    # ========================================================
    # ASSIGNED
    # ========================================================

    if status_update.status == "Assigned":

        if complaint.assigned_at is None:

            complaint.assigned_at = now

            sla_hours = get_sla_hours(
                complaint.priority
            )

            complaint.sla_deadline = (

                now +
                timedelta(
                    hours=sla_hours
                )

            )


    # ========================================================
    # IN PROGRESS
    # ========================================================

    elif status_update.status == "In Progress":

        if complaint.assigned_at is None:

            complaint.assigned_at = now

            sla_hours = get_sla_hours(
                complaint.priority
            )

            complaint.sla_deadline = (

                now +
                timedelta(
                    hours=sla_hours
                )

            )


    # ========================================================
    # RESOLVED
    # ========================================================

    elif status_update.status == "Resolved":

        complaint.resolved_at = now


    # ========================================================
    # SAVE
    # ========================================================

    db.commit()

    db.refresh(complaint)


    return complaint


# ============================================================
# ASSIGN COMPLAINT TO OFFICER
#
# ADMIN ONLY
# ============================================================

@router.patch(
    "/{complaint_id}/assign/{officer_id}"
)
def assign_complaint(

    complaint_id: str,

    officer_id: int,

    db: Session = Depends(get_db),

    current_user: User = Depends(
        require_roles("admin")
    )

):

    # ========================================================
    # FIND COMPLAINT
    # ========================================================

    complaint = (

        db.query(Complaint)

        .filter(
            Complaint.complaint_id ==
            complaint_id
        )

        .first()

    )


    if not complaint:

        raise HTTPException(

            status_code=404,

            detail="Complaint not found"

        )


    # ========================================================
    # FIND OFFICER
    # ========================================================

    officer = (

        db.query(User)

        .filter(
            User.id == officer_id
        )

        .first()

    )


    if not officer:

        raise HTTPException(

            status_code=404,

            detail="Officer not found"

        )


    # ========================================================
    # CHECK OFFICER ROLE
    # ========================================================

    officer_role = get_role_value(
        officer
    )


    if officer_role != "officer":

        raise HTTPException(

            status_code=400,

            detail=
            "Selected user is not an officer"

        )


    # ========================================================
    # ASSIGN OFFICER
    # ========================================================

    complaint.assigned_officer_id = (
        officer.id
    )

    complaint.status = "Assigned"


    now = datetime.utcnow()

    complaint.assigned_at = now


    # ========================================================
    # SLA DEADLINE
    # ========================================================

    sla_hours = get_sla_hours(
        complaint.priority
    )


    complaint.sla_deadline = (

        now +
        timedelta(
            hours=sla_hours
        )

    )


    # ========================================================
    # SAVE
    # ========================================================

    db.commit()

    db.refresh(complaint)


    return {

        "message":
            "Complaint assigned successfully",

        "complaint_id":
            complaint.complaint_id,

        "assigned_officer_id":
            complaint.assigned_officer_id,

        "officer_name":
            officer.name,

        "status":
            complaint.status

    }


# ============================================================
# SOP RECOMMENDATION
# ============================================================

@router.get(
    "/{complaint_id}/sop"
)
def get_complaint_sop(

    complaint_id: str,

    db: Session = Depends(get_db)

):

    # ========================================================
    # FIND COMPLAINT
    # ========================================================

    complaint = (

        db.query(Complaint)

        .filter(
            Complaint.complaint_id ==
            complaint_id
        )

        .first()

    )


    if not complaint:

        raise HTTPException(

            status_code=404,

            detail="Complaint not found"

        )


    # ========================================================
    # GENERATE SOP
    # ========================================================

    sop = get_sop_recommendation(

        category=complaint.category,

        title=complaint.title,

        description=complaint.description,

        priority=complaint.priority,

        status=complaint.status

    )


    # ========================================================
    # RETURN SOP
    # ========================================================

    return {

        "complaint_id":
            complaint.complaint_id,

        "title":
            complaint.title,

        "category":
            complaint.category,

        "priority":
            complaint.priority,

        "status":
            complaint.status,

        "sop":
            sop

    }