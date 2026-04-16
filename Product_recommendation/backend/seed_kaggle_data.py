"""
ShopSense AI - Kaggle Amazon Products Seeder
Imports real Amazon products from Kaggle dataset into the database.
"""
import asyncio
import os
import re
from datetime import datetime
from uuid import uuid4

# Try to import kagglehub, fallback to pandas CSV
try:
    import kagglehub
    from kagglehub import KaggleDatasetAdapter
    HAS_KAGGLEHUB = True
except ImportError:
    HAS_KAGGLEHUB = False

import pandas as pd

from app.database import async_session_maker, init_db
from app.models.product import Product
from app.services.embedding_service import get_embedding_service


def clean_price(price_str):
    """Clean price string like '₹1,299' to float 1299.0"""
    if pd.isna(price_str) or price_str is None:
        return None
    if isinstance(price_str, (int, float)):
        return float(price_str)
    # Remove currency symbols, commas, and whitespace
    cleaned = re.sub(r'[₹$,\s]', '', str(price_str))
    try:
        return float(cleaned)
    except ValueError:
        return None


def clean_rating(rating_str):
    """Clean rating string to float"""
    if pd.isna(rating_str) or rating_str is None:
        return 0.0
    if isinstance(rating_str, (int, float)):
        return float(rating_str)
    try:
        # Handle formats like "4.5 out of 5 stars"
        match = re.search(r'(\d+\.?\d*)', str(rating_str))
        if match:
            return float(match.group(1))
    except:
        pass
    return 0.0


def clean_rating_count(count_str):
    """Clean rating count string to int"""
    if pd.isna(count_str) or count_str is None:
        return 0
    if isinstance(count_str, (int, float)):
        return int(count_str)
    try:
        # Remove commas and convert
        cleaned = re.sub(r'[,\s]', '', str(count_str))
        return int(float(cleaned))
    except:
        return 0


def generate_tags(row):
    """Generate tags from product name and category"""
    tags = []
    name = str(row.get('name', '')).lower()
    category = str(row.get('main_category', '')).lower()
    
    # Common product attributes
    keywords = ['wireless', 'bluetooth', 'gaming', 'premium', 'pro', 'smart', 
                'portable', 'rechargeable', 'waterproof', 'led', 'usb', 'hd',
                'organic', 'natural', 'vegan', 'handmade', 'vintage', 'modern']
    
    for kw in keywords:
        if kw in name:
            tags.append(kw)
    
    return tags[:5]  # Limit to 5 tags


async def seed_kaggle_products(limit=None, batch_size=100, generate_embeddings=True):
    """Import products from Kaggle dataset."""
    
    print("\n" + "="*60)
    print("📦 ShopSense AI - Kaggle Amazon Products Seeder")
    print("="*60 + "\n")
    
    # Load dataset
    print("📂 Loading Kaggle dataset...")
    
    df = None
    
    # Method 1: Try kagglehub
    if HAS_KAGGLEHUB:
        try:
            print("   Using kagglehub to load dataset...")
            df = kagglehub.load_dataset(
                KaggleDatasetAdapter.PANDAS,
                "lokeshparab/amazon-products-dataset",
                "",
            )
            print(f"   ✅ Loaded {len(df)} products via kagglehub")
        except Exception as e:
            print(f"   ⚠️ kagglehub failed: {e}")
    
    # Method 2: Try local CSV files
    if df is None:
        csv_paths = [
            "data/amazon_products.csv",
            "data/All Electronics.csv",
            "data/All Beauty.csv",
            os.path.expanduser("~/.cache/kagglehub/datasets/lokeshparab/amazon-products-dataset/versions/1/All Electronics.csv"),
        ]
        
        for path in csv_paths:
            if os.path.exists(path):
                try:
                    print(f"   Loading from {path}...")
                    df = pd.read_csv(path)
                    print(f"   ✅ Loaded {len(df)} products from CSV")
                    break
                except Exception as e:
                    print(f"   ⚠️ Failed to load {path}: {e}")
    
    # Method 3: Download via kagglehub
    if df is None and HAS_KAGGLEHUB:
        try:
            print("   Downloading dataset via kagglehub...")
            path = kagglehub.dataset_download("lokeshparab/amazon-products-dataset")
            print(f"   Downloaded to: {path}")
            
            # Find CSV files in the downloaded path
            for root, dirs, files in os.walk(path):
                for file in files:
                    if file.endswith('.csv'):
                        csv_path = os.path.join(root, file)
                        print(f"   Loading {csv_path}...")
                        df = pd.read_csv(csv_path)
                        print(f"   ✅ Loaded {len(df)} products")
                        break
                if df is not None:
                    break
        except Exception as e:
            print(f"   ⚠️ Download failed: {e}")
    
    if df is None:
        print("\n❌ Could not load dataset. Please ensure you have:")
        print("   1. Installed kagglehub: pip install kagglehub[pandas-datasets]")
        print("   2. Set up Kaggle API credentials (~/.kaggle/kaggle.json)")
        print("   3. Or manually download CSV to backend/data/amazon_products.csv")
        return
    
    # Show dataframe info
    print(f"\n📊 Dataset columns: {list(df.columns)}")
    print(f"📊 Total rows: {len(df)}")
    
    # Apply limit if specified
    if limit:
        df = df.head(limit)
        print(f"📊 Using first {limit} rows")
    
    # Initialize database
    print("\n🗄️ Initializing database...")
    await init_db()
    
    # Initialize embedding service
    embedding_service = None
    if generate_embeddings:
        print("🧠 Loading embedding service...")
        embedding_service = await get_embedding_service()
    
    # Process and insert products
    print(f"\n🔄 Processing {len(df)} products in batches of {batch_size}...")
    
    products_created = 0
    products_skipped = 0
    errors = 0
    
    async with async_session_maker() as session:
        for batch_start in range(0, len(df), batch_size):
            batch_end = min(batch_start + batch_size, len(df))
            batch_df = df.iloc[batch_start:batch_end]
            
            batch_products = []
            
            for idx, row in batch_df.iterrows():
                try:
                    # Map Kaggle columns to our schema
                    title = str(row.get('name', row.get('title', 'Unknown Product')))[:500]
                    
                    if not title or title == 'nan' or len(title) < 3:
                        products_skipped += 1
                        continue
                    
                    # Clean prices
                    price = clean_price(row.get('discount_price', row.get('discounted_price', row.get('price'))))
                    original_price = clean_price(row.get('actual_price', row.get('original_price')))
                    
                    if price is None or price <= 0:
                        price = clean_price(row.get('actual_price', row.get('original_price', 999)))
                        if price is None or price <= 0:
                            products_skipped += 1
                            continue
                    
                    # Categories
                    category = str(row.get('main_category', row.get('category', 'General')))[:255]
                    subcategory = str(row.get('sub_category', row.get('subcategory', '')))[:255]
                    
                    if category == 'nan':
                        category = 'General'
                    if subcategory == 'nan':
                        subcategory = None
                    
                    # Image URL
                    image_url = str(row.get('image', row.get('image_url', '')))
                    if image_url == 'nan' or not image_url.startswith('http'):
                        image_url = f"https://picsum.photos/seed/{uuid4().hex[:8]}/400/400"
                    
                    # Rating
                    rating = clean_rating(row.get('ratings', row.get('rating', 0)))
                    rating_count = clean_rating_count(row.get('no_of_ratings', row.get('rating_count', 0)))
                    
                    # Generate embedding
                    embedding = None
                    if embedding_service and generate_embeddings:
                        try:
                            embed_text = f"{title} {category} {subcategory or ''}"
                            embedding = await embedding_service.get_text_embedding(embed_text)
                        except Exception as e:
                            pass  # Skip embedding on error
                    
                    # Create product
                    product = Product(
                        id=str(uuid4()),
                        title=title,
                        description=title,  # Use title as description if not available
                        brand=str(row.get('brand', ''))[:255] if row.get('brand') and str(row.get('brand')) != 'nan' else None,
                        price=price,
                        original_price=original_price if original_price and original_price > price else None,
                        currency="INR",
                        category=category,
                        subcategory=subcategory,
                        tags=generate_tags(row),
                        image_url=image_url,
                        rating=min(5.0, max(0.0, rating)),
                        rating_count=rating_count,
                        trending_score=rating * 10 + (rating_count / 100),
                        in_stock="true",
                        stock_quantity=100,
                        embedding=embedding,
                        created_at=datetime.utcnow()
                    )
                    
                    batch_products.append(product)
                    products_created += 1
                    
                except Exception as e:
                    errors += 1
                    if errors < 5:
                        print(f"   ⚠️ Error processing row {idx}: {e}")
            
            # Bulk insert batch
            if batch_products:
                session.add_all(batch_products)
                await session.commit()
            
            # Progress update
            progress = (batch_end / len(df)) * 100
            print(f"   📦 Progress: {batch_end}/{len(df)} ({progress:.1f}%) - Created: {products_created}")
    
    print("\n" + "="*60)
    print("✅ Import Complete!")
    print("="*60)
    print(f"   📦 Products created: {products_created}")
    print(f"   ⏭️ Products skipped: {products_skipped}")
    print(f"   ❌ Errors: {errors}")
    print("="*60 + "\n")


async def main():
    """Main entry point."""
    import argparse
    
    parser = argparse.ArgumentParser(description='Import Kaggle Amazon products')
    parser.add_argument('--limit', type=int, default=None, help='Limit number of products to import')
    parser.add_argument('--batch-size', type=int, default=100, help='Batch size for database inserts')
    parser.add_argument('--no-embeddings', action='store_true', help='Skip embedding generation')
    
    args = parser.parse_args()
    
    await seed_kaggle_products(
        limit=args.limit,
        batch_size=args.batch_size,
        generate_embeddings=not args.no_embeddings
    )


if __name__ == "__main__":
    asyncio.run(main())
