import asyncio
import httpx
from sqlalchemy import text
from app.database import async_session_maker

async def check_db():
    print("--- Database Check ---")
    try:
        async with async_session_maker() as session:
            result = await session.execute(text("SELECT count(id) FROM products"))
            count = result.scalar()
            print(f"✅ DB Product Count: {count}")
    except Exception as e:
        print(f"❌ DB Error: {e}")

async def check_api():
    print("\n--- API Check ---")
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get("http://localhost:8000/products?page=1&page_size=1")
            print(f"Status Code: {response.status_code}")
            if response.status_code == 200:
                data = response.json()
                print(f"✅ API Response Items: {len(data.get('items', []))}")
                print(f"✅ API Total: {data.get('total')}")
            else:
                print(f"❌ API Error Content: {response.text}")
    except Exception as e:
        print(f"❌ API Connection Error: {e}")

async def main():
    await check_db()
    await check_api()

if __name__ == "__main__":
    asyncio.run(main())
