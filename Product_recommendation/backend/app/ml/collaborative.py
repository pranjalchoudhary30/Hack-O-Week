"""
ShopSense AI - Collaborative Filtering
"""
import numpy as np
from typing import List, Dict, Tuple, Optional
from collections import defaultdict


class CollaborativeFilter:
    """
    Item-based collaborative filtering using implicit feedback.
    
    Uses cosine similarity between item co-occurrence vectors.
    """
    
    def __init__(self):
        self.item_similarity: Dict[str, Dict[str, float]] = {}
        self.user_items: Dict[str, List[str]] = defaultdict(list)
        self.item_users: Dict[str, List[str]] = defaultdict(list)
    
    def fit(self, interactions: List[Tuple[str, str, float]]):
        """
        Train the collaborative filter.
        
        Args:
            interactions: List of (user_id, item_id, weight) tuples
        """
        # Build user-item and item-user indices
        self.user_items.clear()
        self.item_users.clear()
        
        for user_id, item_id, weight in interactions:
            self.user_items[user_id].append((item_id, weight))
            self.item_users[item_id].append((user_id, weight))
        
        # Compute item-item similarity
        self._compute_item_similarity()
    
    def _compute_item_similarity(self):
        """Compute pairwise item similarities using co-occurrence."""
        items = list(self.item_users.keys())
        n_items = len(items)
        
        if n_items == 0:
            return
        
        # Build co-occurrence matrix
        item_to_idx = {item: idx for idx, item in enumerate(items)}
        cooccurrence = np.zeros((n_items, n_items))
        
        for user_id, user_items in self.user_items.items():
            item_ids = [item_id for item_id, _ in user_items]
            weights = [weight for _, weight in user_items]
            
            for i, (item_i, weight_i) in enumerate(zip(item_ids, weights)):
                idx_i = item_to_idx.get(item_i)
                if idx_i is None:
                    continue
                
                for j, (item_j, weight_j) in enumerate(zip(item_ids, weights)):
                    if i >= j:
                        continue
                    idx_j = item_to_idx.get(item_j)
                    if idx_j is None:
                        continue
                    
                    # Weighted co-occurrence
                    score = weight_i * weight_j
                    cooccurrence[idx_i, idx_j] += score
                    cooccurrence[idx_j, idx_i] += score
        
        # Normalize to get cosine similarity
        norms = np.sqrt(np.diag(cooccurrence) + 1e-8)
        similarity = cooccurrence / (norms[:, None] * norms[None, :] + 1e-8)
        
        # Store as dictionary
        self.item_similarity = {}
        for i, item_i in enumerate(items):
            self.item_similarity[item_i] = {}
            for j, item_j in enumerate(items):
                if i != j and similarity[i, j] > 0.01:
                    self.item_similarity[item_i][item_j] = similarity[i, j]
    
    def recommend(
        self,
        user_id: str,
        n_recommendations: int = 10,
        exclude_items: List[str] = None
    ) -> List[Tuple[str, float]]:
        """
        Generate recommendations for a user.
        
        Args:
            user_id: User to recommend for
            n_recommendations: Number of items to return
            exclude_items: Items to exclude (e.g., already purchased)
        
        Returns:
            List of (item_id, score) tuples
        """
        if user_id not in self.user_items:
            return []
        
        exclude_set = set(exclude_items) if exclude_items else set()
        
        # Score all items based on similarity to user's items
        item_scores = defaultdict(float)
        
        for item_id, weight in self.user_items[user_id]:
            if item_id not in self.item_similarity:
                continue
            
            for similar_item, similarity in self.item_similarity[item_id].items():
                if similar_item not in exclude_set:
                    item_scores[similar_item] += similarity * weight
        
        # Sort by score
        sorted_items = sorted(
            item_scores.items(),
            key=lambda x: x[1],
            reverse=True
        )
        
        return sorted_items[:n_recommendations]
    
    def get_similar_items(
        self,
        item_id: str,
        n_similar: int = 10
    ) -> List[Tuple[str, float]]:
        """Get items similar to a given item."""
        if item_id not in self.item_similarity:
            return []
        
        similar = sorted(
            self.item_similarity[item_id].items(),
            key=lambda x: x[1],
            reverse=True
        )
        
        return similar[:n_similar]
