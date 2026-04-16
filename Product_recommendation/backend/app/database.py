"""
ShopSense AI - Database Configuration
"""
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from typing import AsyncGenerator, Optional
import json

# Optional Redis import
try:
    from redis import asyncio as aioredis
    REDIS_AVAILABLE = True
except ImportError:
    aioredis = None
    REDIS_AVAILABLE = False

from app.config import settings

# SQLAlchemy async engine
engine = create_async_engine(
    settings.database_url,
    echo=settings.debug,
    future=True
)

# Async session factory
async_session_maker = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False
)

# Base class for models
Base = declarative_base()

# Redis client (lazy initialization)
_redis_client = None


async def get_redis():
    """Get Redis client instance (returns None if Redis not configured)."""
    global _redis_client
    if not REDIS_AVAILABLE or not settings.redis_url:
        return None
    if _redis_client is None:
        try:
            _redis_client = await aioredis.from_url(
                settings.redis_url,
                encoding="utf-8",
                decode_responses=True
            )
        except Exception:
            return None
    return _redis_client


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Dependency to get database session."""
    async with async_session_maker() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def init_db():
    """Initialize database tables."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def close_db():
    """Close database connections."""
    await engine.dispose()
    global _redis_client
    if _redis_client:
        await _redis_client.close()


class SessionManager:
    """Manage user sessions in Redis for real-time personalization."""
    
    def __init__(self, redis_client: aioredis.Redis):
        self.redis = redis_client
        self.session_ttl = 3600 * 24  # 24 hours
    
    async def get_session(self, session_id: str) -> dict:
        """Get user session data."""
        data = await self.redis.get(f"session:{session_id}")
        return json.loads(data) if data else {}
    
    async def update_session(self, session_id: str, data: dict):
        """Update user session with new data."""
        existing = await self.get_session(session_id)
        existing.update(data)
        await self.redis.setex(
            f"session:{session_id}",
            self.session_ttl,
            json.dumps(existing)
        )
    
    async def add_viewed_product(self, session_id: str, product_id: str):
        """Track viewed products in session."""
        key = f"session:{session_id}:viewed"
        await self.redis.lpush(key, product_id)
        await self.redis.ltrim(key, 0, 49)  # Keep last 50
        await self.redis.expire(key, self.session_ttl)
    
    async def get_viewed_products(self, session_id: str) -> list:
        """Get recently viewed products."""
        key = f"session:{session_id}:viewed"
        return await self.redis.lrange(key, 0, -1)
