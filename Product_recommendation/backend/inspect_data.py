import asyncio
from sqlalchemy import text
from app.database import async_session_maker

async def check_products():
    async with async_session_maker() as session:
        # Check for the specific weird titles
        print("--- Checking specific suspicious titles ---")
        t = text("SELECT title, category, subcategory, image_url FROM products WHERE title LIKE :p1 OR title LIKE :p2")
        result = await session.execute(t, {'p1': '%Apple Laptops%', 'p2': '%Corsair%'})
        for row in result:
            print(f"Title: {row.title}\n  Category: {row.category}\n  Subcategory: {row.subcategory}\n  URL: {row.image_url}\n")

        # Check category distribution
        print("\n--- Category Distribution ---")
        result = await session.execute(text("SELECT category, count(*) FROM products GROUP BY category"))
        for row in result:
            print(f"{row[0]}: {row[1]}")

if __name__ == "__main__":
    asyncio.run(check_products())
