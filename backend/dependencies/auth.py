from fastapi import Depends, HTTPException, status
from database.models import User
from routes.auth import get_current_user


def normalize_role(role):
    """
    Convert role into a simple lowercase string.

    Supports:
    - "citizen"
    - SQLAlchemy/Python Enum
    - "UserRole.citizen"
    """
    if hasattr(role, "value"):
        role = role.value
    elif hasattr(role, "name"):
        role = role.name

    role = str(role).strip().lower()

    if "." in role:
        role = role.split(".")[-1]

    return role


def get_current_user_from_db(
    current_user: User = Depends(get_current_user)
):
    return current_user


def require_roles(*allowed_roles):

    # Normalize allowed roles once
    normalized_allowed_roles = [
        normalize_role(role)
        for role in allowed_roles
    ]

    def role_checker(
        current_user: User = Depends(
            get_current_user_from_db
        )
    ):
        user_role = normalize_role(
            current_user.role
        )

        print(
            f"RBAC CHECK -> user_id={current_user.id}, "
            f"role={repr(current_user.role)}, "
            f"normalized_role={user_role!r}, "
            f"allowed={normalized_allowed_roles}"
        )

        if user_role not in normalized_allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail={
                    "message": "You do not have permission to access this resource",
                    "user_role": user_role,
                    "allowed_roles": normalized_allowed_roles
                }
            )

        return current_user

    return role_checker