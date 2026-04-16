"""
ShopSense AI - Services Package
"""
from app.services.recommendation_engine import RecommendationEngine
from app.services.embedding_service import EmbeddingService
from app.services.chat_service import ChatService
from app.services.trending_service import TrendingService
from app.services.vector_store import VectorStore, get_vector_store

__all__ = [
    "RecommendationEngine",
    "EmbeddingService", 
    "ChatService",
    "TrendingService",
    "VectorStore",
    "get_vector_store"
]
