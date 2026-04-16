"""
ShopSense AI - Content-Based Filtering
"""
import numpy as np
from typing import List, Dict, Tuple, Optional
from app.services.vector_store import get_vector_store
from app.services.embedding_service import get_embedding_service


class ContentBasedFilter:
    """
    Content-based filtering using product embeddings.
    
    Recommends items similar to user's liked items based on content.
    """
    
    def __init__(self):
        self.vector_store = get_vector_store()
        self.embedding_service = get_embedding_service()
    
    def get_similar_products(
        self,
        product_embedding: List[float],
        n_similar: int = 10,
        exclude_ids: List[str] = None
    ) -> List[Tuple[str, float]]:
        """
        Get products similar to a given product embedding.
        
        Args:
            product_embedding: The source product's embedding
            n_similar: Number of similar items to return
            exclude_ids: Product IDs to exclude
        
        Returns:
            List of (product_id, similarity_score) tuples
        """
        return self.vector_store.search_similar_with_scores(
            embedding=product_embedding,
            k=n_similar,
            exclude_ids=exclude_ids
        )
    
    def recommend_for_user(
        self,
        user_taste_vector: List[float],
        n_recommendations: int = 10,
        exclude_ids: List[str] = None
    ) -> List[Tuple[str, float]]:
        """
        Recommend products based on user's aggregated taste vector.
        
        Args:
            user_taste_vector: User's learned taste embedding
            n_recommendations: Number of items to return
            exclude_ids: Items to exclude (already interacted)
        
        Returns:
            List of (product_id, similarity_score) tuples
        """
        return self.vector_store.search_similar_with_scores(
            embedding=user_taste_vector,
            k=n_recommendations,
            exclude_ids=exclude_ids
        )
    
    def compute_category_similarity(
        self,
        category_embeddings: Dict[str, List[float]],
        user_categories: Dict[str, float]
    ) -> Dict[str, float]:
        """
        Compute category affinity based on embedding similarity.
        
        Args:
            category_embeddings: Embeddings for each category
            user_categories: User's category interaction weights
        
        Returns:
            Dict mapping category to affinity score
        """
        if not category_embeddings or not user_categories:
            return {}
        
        # Compute weighted average of user's interacted categories
        total_weight = sum(user_categories.values())
        if total_weight == 0:
            return {}
        
        user_category_embedding = np.zeros_like(
            list(category_embeddings.values())[0]
        )
        
        for category, weight in user_categories.items():
            if category in category_embeddings:
                user_category_embedding += (
                    np.array(category_embeddings[category]) * weight / total_weight
                )
        
        # Compute similarity to all categories
        affinities = {}
        for category, embedding in category_embeddings.items():
            similarity = self.embedding_service.compute_similarity(
                user_category_embedding.tolist(),
                embedding
            )
            affinities[category] = similarity
        
        return affinities
