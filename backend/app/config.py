from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    cors_origins: str = "https://vest-sooty-two.vercel.app,http://localhost:5173,http://127.0.0.1:5173"
    image_cache_dir: Path = Path(__file__).resolve().parents[2] / "data" / "image-cache"
    exclusions_file: Path = Path(__file__).resolve().parents[1] / "data" / "excluded_images.txt"

    model_config = SettingsConfigDict(env_prefix="FASHION_", env_file=".env", extra="ignore")

    @property
    def allowed_origins(self) -> list[str]:
        required_origins = ("https://vest-sooty-two.vercel.app", "http://localhost:5173", "http://127.0.0.1:5173")
        configured_origins = (origin.strip() for origin in self.cors_origins.split(",") if origin.strip())
        return list(dict.fromkeys((*required_origins, *configured_origins)))


settings = Settings()
