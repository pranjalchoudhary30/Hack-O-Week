"""
ShopSense AI - Configuration Settings
"""
from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import Optional


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # Database
    database_url: str = "sqlite+aiosqlite:///./shopsense.db"
    redis_url: str = ""
    
    # JWT Authentication
    jwt_secret: str = "your-super-secret-key-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expiration_hours: int = 24
    
    # OpenAI
    openai_api_key: Optional[str] = None
    
    # ML Models
    embedding_model: str = "all-MiniLM-L6-v2"
    clip_model: str = "ViT-B-32"
    
    # Server
    host: str = "0.0.0.0"
    port: int = 8000
    debug: bool = True
    
    # Recommendation settings
    default_recommendations_count: int = 20
    diversity_weight: float = 0.3
    trend_boost_weight: float = 0.2
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()


settings = get_settings()
