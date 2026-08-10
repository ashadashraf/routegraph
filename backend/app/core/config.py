from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_DIR = Path(__file__).resolve().parents[2]
REPO_DIR = BACKEND_DIR.parent


class Settings(BaseSettings):
    cognodb_uri: str | None = None
    cognodb_username: str = "cognodb"
    cognodb_password: str | None = None
    cors_allow_origins: str = (
        "http://localhost:5173,http://127.0.0.1:5173"
    )

    @property
    def cors_origins(self) -> list[str]:
        return [
            origin.strip().rstrip("/")
            for origin in self.cors_allow_origins.split(",")
            if origin.strip()
        ]

    model_config = SettingsConfigDict(
        env_file=(REPO_DIR / ".env", BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        case_sensitive=False,
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()


def require_cognodb_settings(settings: Settings) -> tuple[str, str, str]:
    missing = [
        name
        for name, value in {
            "COGNODB_URI": settings.cognodb_uri,
            "COGNODB_PASSWORD": settings.cognodb_password,
        }.items()
        if not value
    ]

    if missing:
        names = ", ".join(missing)
        raise RuntimeError(
            f"Missing required CognoDB environment variable(s): {names}."
        )

    return (
        settings.cognodb_uri,
        settings.cognodb_username,
        settings.cognodb_password,
    )
