"""Quick test to check database."""
import asyncio
from app.database import async_session_maker
from sqlalchemy import text

async def test():
    async with async_session_maker() as s:
        r = await s.execute(text('SELECT COUNT(*) FROM products'))
        print(f'Products: {r.scalar()}')
        r = await s.execute(text('SELECT COUNT(*) FROM users'))
        print(f'Users: {r.scalar()}')

asyncio.run(test())
