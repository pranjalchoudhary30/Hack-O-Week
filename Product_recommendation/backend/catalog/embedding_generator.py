"""
Embedding Generator - Generate and store embeddings for product search & recommendations
Uses SentenceTransformers for text embeddings
"""
import asyncio
import json
from pathlib import Path
from typing import List, Optional
import sys

sys.path.insert(0, str(Path(__file__).parent.parent))

try:
    from sentence_transformers import SentenceTransformer
    EMBEDDINGS_AVAILABLE = True
except ImportError:
    EMBEDDINGS_AVAILABLE = False
    print("⚠️ sentence-transformers not installed. Run: pip install sentence-transformers")

from sqlalchemy import select, update
from app.database import async_session_maker
from app.models.product import Product


class EmbeddingGenerator:
    """Generate embeddings for products using SentenceTransformers"""
    
    def __init__(self, model_name: str = "all-MiniLM-L6-v2"):
        if not EMBEDDINGS_AVAILABLE:
            raise ImportError("sentence-transformers is required")
        
        print(f"🔄 Loading embedding model: {model_name}")
        self.model = SentenceTransformer(model_name)
        self.embedding_dim = self.model.get_sentence_embedding_dimension()
        print(f"✅ Model loaded. Embedding dimension: {self.embedding_dim}")
    
    def create_product_text(self, product: dict) -> str:
        """Create text representation of product for embedding"""
        parts = [
            product.get("title", ""),
            product.get("description", ""),
            product.get("brand", ""),
            product.get("category", ""),
            product.get("subcategory", ""),
        ]
        
        # Add tags
        tags = product.get("tags", [])
        if isinstance(tags, list):
            parts.extend(tags)
        elif isinstance(tags, str):
            parts.extend(tags.split("|"))
        
        return " ".join(filter(None, parts))
    
    def generate_embeddings(self, texts: List[str], batch_size: int = 64) -> List[List[float]]:
        """Generate embeddings for a list of texts"""
        embeddings = self.model.encode(
            texts,
            batch_size=batch_size,
            show_progress_bar=True,
            convert_to_numpy=True
        )
        return [emb.tolist() for emb in embeddings]
    
    async def update_database_embeddings(self, batch_size: int = 100):
        """Generate and store embeddings for all products in database"""
        
        async with async_session_maker() as session:
            # Get all products without embeddings
            result = await session.execute(
                select(Product).where(Product.embedding == None)
            )
            products = result.scalars().all()
            
            if not products:
                print("✅ All products already have embeddings!")
                return
            
            print(f"📦 Found {len(products)} products without embeddings")
            
            total_updated = 0
            for i in range(0, len(products), batch_size):
                batch = products[i:i + batch_size]
                
                # Create text representations
                texts = []
                for p in batch:
                    text = self.create_product_text({
                        "title": p.title,
                        "description": p.description,
                        "brand": p.brand,
                        "category": p.category,
                        "subcategory": p.subcategory,
                        "tags": p.tags,
                    })
                    texts.append(text)
                
                # Generate embeddings
                embeddings = self.generate_embeddings(texts, batch_size=batch_size)
                
                # Update products
                for product, embedding in zip(batch, embeddings):
                    product.embedding = embedding
                
                await session.commit()
                total_updated += len(batch)
                print(f"✅ Updated {total_updated}/{len(products)} products with embeddings")
            
            print(f"🎉 Embedding generation complete! Total: {total_updated} products")


async def generate_embeddings_from_json(json_path: str, output_path: str):
    """Generate embeddings for products in JSON file"""
    
    generator = EmbeddingGenerator()
    
    with open(json_path, 'r', encoding='utf-8') as f:
        products = json.load(f)
    
    print(f"📦 Generating embeddings for {len(products)} products...")
    
    texts = [generator.create_product_text(p) for p in products]
    embeddings = generator.generate_embeddings(texts)
    
    # Add embeddings to products
    for product, embedding in zip(products, embeddings):
        product["embedding"] = embedding
    
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(products, f, indent=2)
    
    print(f"✅ Saved products with embeddings to {output_path}")


async def main():
    """Main function to generate embeddings"""
    import argparse
    
    parser = argparse.ArgumentParser(description="Generate product embeddings")
    parser.add_argument("--json", type=str, help="Path to JSON file")
    parser.add_argument("--output", type=str, help="Output path for JSON with embeddings")
    parser.add_argument("--database", action="store_true", help="Update database embeddings")
    
    args = parser.parse_args()
    
    if args.database:
        generator = EmbeddingGenerator()
        await generator.update_database_embeddings()
    elif args.json and args.output:
        await generate_embeddings_from_json(args.json, args.output)
    else:
        print("Usage:")
        print("  --database              Update embeddings in database")
        print("  --json FILE --output FILE  Generate embeddings for JSON file")


if __name__ == "__main__":
    asyncio.run(main())
