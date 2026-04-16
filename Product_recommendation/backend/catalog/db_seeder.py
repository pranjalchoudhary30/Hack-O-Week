"""
Database Seeder - Bulk insert products into database
Supports both SQLite (current) and MySQL
"""
import asyncio
import json
from pathlib import Path
from datetime import datetime
from sqlalchemy import text

# Import from your existing app
import sys
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.database import engine, async_session_maker
from app.models.product import Product
from catalog.generator import ProductGenerator


async def seed_from_generator(num_products: int = 10000, clear_existing: bool = True):
    """Generate and insert products directly into the database"""
    
    print(f"🚀 Starting database seeding with {num_products} products...")
    
    # Generate products
    generator = ProductGenerator(total_products=num_products)
    products_data = generator.generate_all()
    
    async with async_session_maker() as session:
        if clear_existing:
            print("🗑️ Clearing existing products...")
            await session.execute(text("DELETE FROM products"))
            await session.commit()
        
        batch_size = 500
        total_inserted = 0
        
        for i in range(0, len(products_data), batch_size):
            batch = products_data[i:i + batch_size]
            products = []
            
            for p in batch:
                product = Product(
                    id=p["id"],
                    title=p["title"],
                    description=p["description"],
                    brand=p["brand"],
                    price=p["price"],
                    original_price=p["original_price"],
                    currency=p["currency"],
                    category=p["category"],
                    subcategory=p["subcategory"],
                    tags=p["tags"],
                    image_url=p["image_url"],
                    rating=p["rating"],
                    rating_count=p["rating_count"],
                    trending_score=p["trending_score"],
                    in_stock=p["in_stock"],
                    stock_quantity=p["stock_quantity"],
                    view_count=p["view_count"],
                    purchase_count=p["purchase_count"],
                    click_count=p["click_count"],
                    created_at=datetime.fromisoformat(p["created_at"]),
                )
                products.append(product)
            
            session.add_all(products)
            await session.commit()
            total_inserted += len(products)
            print(f"✅ Inserted {total_inserted}/{len(products_data)} products...")
        
        print(f"🎉 Database seeding complete! Total: {total_inserted} products")
    
    # Export to files as backup
    output_dir = Path(__file__).parent / "data"
    output_dir.mkdir(exist_ok=True)
    generator.export_csv(str(output_dir / "products.csv"))
    generator.export_json(str(output_dir / "products.json"))
    
    return total_inserted


async def seed_from_json(json_path: str, clear_existing: bool = True):
    """Seed database from existing JSON file"""
    
    print(f"📂 Loading products from {json_path}...")
    
    with open(json_path, 'r', encoding='utf-8') as f:
        products_data = json.load(f)
    
    print(f"📦 Found {len(products_data)} products")
    
    async with async_session_maker() as session:
        if clear_existing:
            print("🗑️ Clearing existing products...")
            await session.execute(text("DELETE FROM products"))
            await session.commit()
        
        batch_size = 500
        total_inserted = 0
        
        for i in range(0, len(products_data), batch_size):
            batch = products_data[i:i + batch_size]
            products = []
            
            for p in batch:
                product = Product(
                    id=p["id"],
                    title=p["title"],
                    description=p["description"],
                    brand=p["brand"],
                    price=p["price"],
                    original_price=p.get("original_price"),
                    currency=p.get("currency", "INR"),
                    category=p["category"],
                    subcategory=p.get("subcategory"),
                    tags=p.get("tags", []),
                    image_url=p.get("image_url"),
                    rating=p.get("rating", 4.0),
                    rating_count=p.get("rating_count", 100),
                    trending_score=p.get("trending_score", 0),
                    in_stock=p.get("in_stock", "true"),
                    stock_quantity=p.get("stock_quantity", 100),
                    view_count=p.get("view_count", 0),
                    purchase_count=p.get("purchase_count", 0),
                    click_count=p.get("click_count", 0),
                    created_at=datetime.fromisoformat(p["created_at"]) if isinstance(p.get("created_at"), str) else datetime.utcnow(),
                )
                products.append(product)
            
            session.add_all(products)
            await session.commit()
            total_inserted += len(products)
            print(f"✅ Inserted {total_inserted}/{len(products_data)} products...")
        
        print(f"🎉 Database seeding complete! Total: {total_inserted} products")
    
    return total_inserted


if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description="Seed product database")
    parser.add_argument("--count", type=int, default=10000, help="Number of products to generate")
    parser.add_argument("--json", type=str, help="Path to JSON file to import")
    parser.add_argument("--keep-existing", action="store_true", help="Keep existing products")
    
    args = parser.parse_args()
    
    if args.json:
        asyncio.run(seed_from_json(args.json, clear_existing=not args.keep_existing))
    else:
        asyncio.run(seed_from_generator(args.count, clear_existing=not args.keep_existing))
