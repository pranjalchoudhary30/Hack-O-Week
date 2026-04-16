"""
ShopSense AI - ML Package
"""
from app.ml.embeddings import generate_product_embeddings
from app.ml.collaborative import CollaborativeFilter
from app.ml.content_based import ContentBasedFilter
from app.ml.hybrid import HybridRecommender

__all__ = [
    "generate_product_embeddings",
    "CollaborativeFilter",
    "ContentBasedFilter",
    "HybridRecommender"
]
