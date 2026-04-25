import time

from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.database import engine


def main() -> None:
    last_error: Exception | None = None
    for _ in range(60):
        try:
            with engine.connect() as connection:
                connection.execute(text("SELECT 1"))
            return
        except SQLAlchemyError as exc:
            last_error = exc
            time.sleep(1)
    raise SystemExit(f"Database tidak siap: {last_error}")


if __name__ == "__main__":
    main()
