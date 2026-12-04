from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from passlib.context import CryptContext
from jose import jwt, JWTError
from sqlalchemy.orm import Session

from database.database import get_db
from database.models import User


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# =========================
# PASSWORD HASHING
# =========================

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


# =========================
# JWT CONFIGURATION
# =========================

SECRET_KEY = "civicvision-secret-key-change-this-later"
ALGORITHM = "HS256"

security = HTTPBearer()


# =========================
# REQUEST MODELS
# =========================

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


# =========================
# ROLE NORMALIZATION
# =========================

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


# =========================
# CREATE JWT TOKEN
# =========================

def create_access_token(user):

    role = normalize_role(user.role)

    payload = {
        "sub": str(user.id),
        "email": user.email,
        "role": role
    }

    return jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


# =========================
# GET CURRENT USER
# =========================

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    token = credentials.credentials

    print("\n========== AUTH DEBUG ==========")
    print("TOKEN RECEIVED:", bool(token))

    # -------------------------
    # Decode JWT
    # -------------------------

    try:

        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        print("JWT PAYLOAD:", payload)

        user_id = payload.get("sub")

        if user_id is None:

            print("AUTH ERROR: sub missing")

            raise HTTPException(
                status_code=401,
                detail="Invalid token"
            )

    except JWTError as e:

        print("JWT ERROR:", repr(e))

        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    # -------------------------
    # Convert user ID
    # -------------------------

    try:

        user_id = int(user_id)

    except (ValueError, TypeError):

        print(
            "AUTH ERROR: Invalid user_id:",
            user_id
        )

        raise HTTPException(
            status_code=401,
            detail="Invalid user ID in token"
        )

    # -------------------------
    # Find user in database
    # -------------------------

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    print(
        "DB USER:",
        None
        if user is None
        else {
            "id": user.id,
            "email": user.email,
            "role": repr(user.role)
        }
    )

    if not user:

        print("AUTH ERROR: User not found")

        raise HTTPException(
            status_code=401,
            detail="User not found"
        )

    # -------------------------
    # Authentication successful
    # -------------------------

    print(
        "AUTH SUCCESS:",
        user.id,
        user.email,
        repr(user.role)
    )

    print("================================\n")

    return user


# =========================
# REGISTER
# =========================

@router.post("/register")
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db)
):

    existing_user = db.query(User).filter(
        User.email == data.email
    ).first()

    if existing_user:

        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    hashed_password = pwd_context.hash(
        data.password
    )

    user = User(
        name=data.name,
        email=data.email,
        password=hashed_password,
        role="citizen"
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "message": "User registered successfully",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": normalize_role(user.role)
        }
    }


# =========================
# LOGIN
# =========================

@router.post("/login")
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        User.email == data.email
    ).first()

    if not user:

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not pwd_context.verify(
        data.password,
        user.password
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = create_access_token(user)

    return {
        "message": "Login successful",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": normalize_role(user.role)
        }
    }


# =========================
# CURRENT USER
# =========================

@router.get("/me")
def get_me(
    current_user: User = Depends(get_current_user)
):

    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": normalize_role(current_user.role)
    }


# =========================
# RESET PASSWORD
# =========================

@router.post("/reset-password")
def reset_password(
    email: str,
    new_password: str,
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user:

        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    user.password = pwd_context.hash(
        new_password
    )

    db.commit()

    return {
        "message": "Password changed successfully",
        "email": user.email
    }