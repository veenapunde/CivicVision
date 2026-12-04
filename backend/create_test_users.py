from database.database import SessionLocal
from database.models import User
from passlib.context import CryptContext


pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


db = SessionLocal()


# ============================================================
# CREATE TEST OFFICER
# ============================================================

officer = db.query(User).filter(
    User.email == "officer@test.com"
).first()

if not officer:

    officer = User(
        name="Test Officer",
        email="officer@test.com",
        password=pwd_context.hash("Officer@123"),
        role="officer"
    )

    db.add(officer)

    print("Test Officer created")

else:

    print("Test Officer already exists")


# ============================================================
# CREATE TEST ADMIN
# ============================================================

admin = db.query(User).filter(
    User.email == "admin@test.com"
).first()

if not admin:

    admin = User(
        name="Test Admin",
        email="admin@test.com",
        password=pwd_context.hash("Admin@123"),
        role="admin"
    )

    db.add(admin)

    print("Test Admin created")

else:

    print("Test Admin already exists")


db.commit()


# ============================================================
# SHOW USERS
# ============================================================

users = db.query(User).all()

print("\nUsers in database:")

for user in users:

    print(
        user.id,
        user.name,
        user.email,
        user.role
    )


db.close()

print("\nTest users setup completed.")