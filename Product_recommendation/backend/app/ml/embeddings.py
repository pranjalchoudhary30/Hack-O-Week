"""
ShopSense AI - Embedding Generation for Products
"""
from typing import List
from app.services.embedding_service import get_embedding_service


def generate_product_embeddings(
    title: str,
    description: str = "",
    category: str = "",
    brand: str = "",
    tags: List[str] = None
) -> List[float]:
    """
    Generate embeddings for a product.
    
    Combines title, description, category, and tags into a rich representation.
    """
    service = get_embedding_service()
    return service.get_product_embedding(
        title=title,
        description=description,
        category=category,
        brand=brand,
        tags=tags
    )


def generate_batch_embeddings(products: List[dict]) -> List[List[float]]:
    """Generate embeddings for multiple products."""
    service = get_embedding_service()
    
    texts = []
    for p in products:
        text_parts = [p.get("title", "")]
        if p.get("category"):
            text_parts.append(f"Category: {p['category']}")
        if p.get("brand"):
            text_parts.append(f"Brand: {p['brand']}")
        if p.get("description"):
            text_parts.append(p["description"][:500])
        if p.get("tags"):
            text_parts.append(" ".join(p["tags"]))
        
        texts.append(" | ".join(text_parts))
    
    return service.get_text_embeddings_batch(texts)
