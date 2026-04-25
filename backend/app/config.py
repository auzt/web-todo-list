from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_timezone: str = "Asia/Jakarta"
    database_url: str = "postgresql+psycopg://todo:todo@localhost:5432/todo"
    jwt_secret: str = "change-me-for-local-dev"
    access_token_expires_seconds: int = 3600
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173,http://192.168.0.4:8000"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
