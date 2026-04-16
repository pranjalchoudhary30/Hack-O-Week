"""
ShopSense AI - Hybrid Recommender
"""
from typing import List, Dict, Tuple, Optional
import numpy as np

from app.ml.collaborative import CollaborativeFilter
from app.ml.content_based import ContentBasedFilter


class HybridRecommender:
    """
    Hybrid recommendation system combining multiple signals.
    
    Weights:
    - Collaborative filtering: User-item interactions
    - Content-based: Product similarity via embeddings
    - Trending: Popularity-based signals
    - Context: Session and user preferences
    """
    
    def __init__(
        self,
        cf_weight: float = 0.3,
        cb_weight: float = 0.4,
        trending_weight: float = 0.2,
        context_weight: float = 0.1
    ):
        self.cf_weight = cf_weight
        self.cb_weight = cb_weight
        self.trending_weight = trending_weight
        self.context_weight = context_weight
        
        self.cf = CollaborativeFilter()
        self.cb = ContentBasedFilter()
    
    def train_collaborative(self, interactions: List[Tuple[str, str, float]]):
        """Train the collaborative filtering component."""
        self.cf.fit(interactions)
    
    def recommend(
        self,
        user_id: str,
        user_taste_vector: Optional[List[float]] = None,
        n_recommendations: int = 20,
        trending_scores: Optional[Dict[str, float]] = None,
        context_scores: Optional[Dict[str, float]] = None,
        exclude_ids: List[str] = None
    ) -> List[Tuple[str, float, str]]:
        """
        Generate ranked recommendations combining all signals.
        
        Args:
            user_id: User to recommend for
            user_taste_vector: User's learned embedding
            n_recommendations: Number of items to return
            trending_scores: Dict of product_id -> trending score
            context_scores: Dict of product_id -> context relevance
            exclude_ids: Items to exclude
        
        Returns:
            List of (product_id, score, reason) tuples
        """
        candidate_scores: Dict[str, Dict[str, float]] = {}
        
        # 1. Collaborative filtering candidates
        cf_recommendations = self.cf.recommend(
            user_id=user_id,
            n_recommendations=n_recommendations * 2,
            exclude_items=exclude_ids
        )
        
        for product_id, score in cf_recommendations:
            if product_id not in candidate_scores:
                candidate_scores[product_id] = {"cf": 0, "cb": 0, "trend": 0, "ctx": 0}
            candidate_scores[product_id]["cf"] = score
        
        # 2. Content-based candidates
        if user_taste_vector:
            cb_recommendations = self.cb.recommend_for_user(
                user_taste_vector=user_taste_vector,
                n_recommendations=n_recommendations * 2,
                exclude_ids=exclude_ids
            )
            
            for product_id, score in cb_recommendations:
                if product_id not in candidate_scores:
                    candidate_scores[product_id] = {"cf": 0, "cb": 0, "trend": 0, "ctx": 0}
                candidate_scores[product_id]["cb"] = score
        
        # 3. Add trending scores
        if trending_scores:
            for product_id, score in trending_scores.items():
                if product_id not in candidate_scores:
                    candidate_scores[product_id] = {"cf": 0, "cb": 0, "trend": 0, "ctx": 0}
                candidate_scores[product_id]["trend"] = score
        
        # 4. Add context scores
        if context_scores:
            for product_id, score in context_scores.items():
                if product_id not in candidate_scores:
                    candidate_scores[product_id] = {"cf": 0, "cb": 0, "trend": 0, "ctx": 0}
                candidate_scores[product_id]["ctx"] = score
        
        # Normalize scores within each component
        for component in ["cf", "cb", "trend", "ctx"]:
            max_score = max(
                (scores[component] for scores in candidate_scores.values()),
                default=1.0
            )
            if max_score > 0:
                for product_id in candidate_scores:
                    candidate_scores[product_id][component] /= max_score
        
        # Compute weighted final scores
        final_scores: List[Tuple[str, float, str]] = []
        
        for product_id, scores in candidate_scores.items():
            final_score = (
                self.cf_weight * scores["cf"] +
                self.cb_weight * scores["cb"] +
                self.trending_weight * scores["trend"] +
                self.context_weight * scores["ctx"]
            )
            
            # Determine primary reason
            components = [
                ("cf", scores["cf"], "Customers like you loved this"),
                ("cb", scores["cb"], "Matches your taste"),
                ("trend", scores["trend"], "Trending now"),
                ("ctx", scores["ctx"], "Perfect for your current session")
            ]
            top_component = max(components, key=lambda x: x[1])
            reason = top_component[2]
            
            final_scores.append((product_id, final_score, reason))
        
        # Sort by final score
        final_scores.sort(key=lambda x: x[1], reverse=True)
        
        return final_scores[:n_recommendations]
    
    def rerank_with_diversity(
        self,
        recommendations: List[Tuple[str, float, str]],
        product_categories: Dict[str, str],
        diversity_factor: float = 0.3
    ) -> List[Tuple[str, float, str]]:
        """
        Re-rank recommendations to ensure category diversity.
        
        Uses maximal marginal relevance (MMR) approach.
        """
        if not recommendations or diversity_factor == 0:
            return recommendations
        
        # Track category coverage
        category_counts: Dict[str, int] = {}
        max_per_category = max(2, int(len(recommendations) * (1 - diversity_factor)))
        
        reranked = []
        remaining = list(recommendations)
        
        while remaining and len(reranked) < len(recommendations):
            # Find best next item considering diversity
            best_idx = -1
            best_score = -float('inf')
            
            for i, (product_id, score, reason) in enumerate(remaining):
                category = product_categories.get(product_id, "unknown")
                category_count = category_counts.get(category, 0)
                
                # Penalize if category is overrepresented
                diversity_penalty = 0
                if category_count >= max_per_category:
                    diversity_penalty = 0.5
                elif category_count > 0:
                    diversity_penalty = 0.1 * category_count
                
                adjusted_score = score * (1 - diversity_factor * diversity_penalty)
                
                if adjusted_score > best_score:
                    best_score = adjusted_score
                    best_idx = i
            
            if best_idx >= 0:
                product_id, score, reason = remaining.pop(best_idx)
                category = product_categories.get(product_id, "unknown")
                category_counts[category] = category_counts.get(category, 0) + 1
                reranked.append((product_id, score, reason))
        
        return reranked
