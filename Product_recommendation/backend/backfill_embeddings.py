import asyncio
from sqlalchemy import select, text
from app.database import async_session_maker
from app.models.product import Product
from app.services.embedding_service import get_embedding_service
from app.services.vector_store import rebuild_indexes_from_db

async def backfill():
    print("Initializing...")
    embedding_service = get_embedding_service()
    
    async with async_session_maker() as session:
        # Get products without embeddings
        # casting to text to be safe with different DB drivers if needed, but ORM is better
        # checking for null embedding
        print("Fetching products without embeddings...")
        result = await session.execute(
            select(Product).where(Product.embedding == None)
        )
        products = result.scalars().all()
        
        print(f"Found {len(products)} products missing embeddings.")
        
        if not products:
            print("No products need embeddings.")
            return

        print("Generating embeddings (this may take a while)...")
        updated_count = 0
        
        # Process in batches to save memory/commits
        batch_size = 50
        for i in range(0, len(products), batch_size):
            batch = products[i:i+batch_size]
            
            for product in batch:
                try:
                    text_content = f"{product.title} {product.category} {product.subcategory or ''}"
                    embedding = embedding_service.get_text_embedding(text_content)
                    product.embedding = embedding
                    updated_count += 1
                except Exception as e:
                    print(f"Error generating embedding for {product.id}: {e}")
            
            await session.commit()
            print(f"Processed {min(i+batch_size, len(products))}/{len(products)} products...")

        print(f"Successfully generated {updated_count} embeddings.")
        
        # Rebuild index
        print("Rebuilding vector index...")
        await rebuild_indexes_from_db(session)
        print("Done!")

if __name__ == "__main__":
    asyncio.run(backfill())
