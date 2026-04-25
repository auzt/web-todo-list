from sqlalchemy import select

from app.database import SessionLocal
from app.models import User
from app.security import hash_password


def main() -> None:
    with SessionLocal() as db:
        existing = db.scalar(select(User).where(User.identifier == "demo@example.com"))
        if existing is not None:
            return
        db.add(
            User(
                name="Demo User",
                identifier="demo@example.com",
                password_hash=hash_password("password123"),
                is_active=True,
            )
        )
        db.commit()


if __name__ == "__main__":
    main()
