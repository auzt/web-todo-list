from pathlib import Path

import psycopg
from sqlalchemy.engine import make_url

from app.config import get_settings


def main() -> None:
    migration_dir = Path(__file__).resolve().parents[1] / "migrations"
    url = make_url(get_settings().database_url)
    dsn = url.set(drivername="postgresql").render_as_string(hide_password=False)
    with psycopg.connect(dsn, autocommit=True) as connection:
        for path in sorted(migration_dir.glob("*.sql")):
            connection.execute(path.read_text(encoding="utf-8"))


if __name__ == "__main__":
    main()
