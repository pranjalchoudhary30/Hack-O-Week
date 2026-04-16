"""
ShopSense AI - Recommendation Engine
"""
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from datetime import datetime, timedelta
from typing import List, Optional, Tuple
import numpy as np
from uuid import UUID

from app.models.product import Product
from app.models.user import User
from app.models.interaction import Interaction
from app.schemas import ProductResponse
from app.services.vector_store import get_vector_store
from app.services.embedding_service import get_embedding_service


class RecommendationEngine:
    """
    Hybrid recommendation engine combining:
    - Collaborative filtering (user-item interactions)
    - Content-based filtering (product embeddings)
    - Session-based context
    - Trending/popularity signals
    - Diversity controls
    """
    
    def __init__(self, db: AsyncSession):
        self.db = db
        self.embedding_service = get_embedding_service()
        self.vector_store = get_vector_store()
    
    async def get_personalized_recommendations(
        self,
        user: User,
        count: int = 20,
        category: Optional[str] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None,
        diversity_level: float = 0.3,
        include_trending: bool = True
    ) -> List[ProductResponse]:
        """
        Generate personalized recommendations for a user.
        
        Pipeline:
        1. Candidate generation (retrieval)
        2. Scoring with hybrid model
        3. Re-ranking with diversity
        4. Explanation generation
        """
        candidates = []
        
        # 1. Content-based candidates (from taste vector)
        if user.taste_vector:
            content_candidates = await self._get_content_based_candidates(
                user.taste_vector, count * 2
            )
            for product_id, score in content_candidates:
                candidates.append((product_id, score, "taste_match"))
        
        # 2. Collaborative filtering candidates
        cf_candidates = await self._get_collaborative_candidates(user.id, count)
        for product_id, score in cf_candidates:
            candidates.append((product_id, score, "cf"))
        
        # 3. Category affinity candidates
        if user.category_affinities:
            affinity_candidates = await self._get_affinity_candidates(
                user.category_affinities, count
            )
            for product_id, score in affinity_candidates:
                candidates.append((product_id, score, "category_affinity"))
        
        # 4. Trending candidates (optional)
        if include_trending:
            trending_candidates = await self._get_trending_candidates(count // 2)
            for product_id, score in trending_candidates:
                candidates.append((product_id, score * 0.5, "trending"))
        
        # If no candidates, fall back to cold start
        if not candidates:
            return await self.get_cold_start_recommendations(
                count, category, min_price, max_price
            )
        
        # Aggregate scores per product
        product_scores = {}
        product_reasons = {}
        
        for product_id, score, reason in candidates:
            if product_id not in product_scores:
                product_scores[product_id] = 0
                product_reasons[product_id] = []
            product_scores[product_id] += score
            if reason not in product_reasons[product_id]:
                product_reasons[product_id].append(reason)
        
        # Sort by score
        sorted_products = sorted(
            product_scores.items(),
            key=lambda x: x[1],
            reverse=True
        )
        
        # Apply diversity filter
        if diversity_level > 0:
            sorted_products = await self._apply_diversity_filter(
                sorted_products, diversity_level
            )
        
        # Fetch product details and apply filters
        product_ids = [UUID(pid) for pid, _ in sorted_products[:count * 2]]
        
        query = select(Product).where(Product.id.in_(product_ids))
        
        if category:
            query = query.where(Product.category == category)
        if min_price is not None:
            query = query.where(Product.price >= min_price)
        if max_price is not None:
            query = query.where(Product.price <= max_price)
        
        query = query.where(Product.in_stock == "true")
        
        result = await self.db.execute(query)
        products = {str(p.id): p for p in result.scalars().all()}
        
        # Build response with explanations
        recommendations = []
        for product_id, score in sorted_products:
            if product_id not in products:
                continue
            
            product = products[product_id]
            reasons = product_reasons.get(product_id, [])
            
            explanation = self._generate_explanation(reasons, product)
            
            recommendations.append(ProductResponse(
                id=product.id,
                title=product.title,
                description=product.description,
                brand=product.brand,
                price=product.price,
                original_price=product.original_price,
                category=product.category,
                subcategory=product.subcategory,
                tags=product.tags or [],
                image_url=product.image_url,
                rating=product.rating,
                rating_count=product.rating_count,
                trending_score=product.trending_score,
                in_stock=product.in_stock == "true",
                created_at=product.created_at,
                recommendation_reason=explanation,
                relevance_score=score
            ))
            
            if len(recommendations) >= count:
                break
        
        return recommendations
    
    async def get_cold_start_recommendations(
        self,
        count: int = 20,
        category: Optional[str] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None
    ) -> List[ProductResponse]:
        """
        Get recommendations for anonymous/new users.
        Uses trending + popularity.
        """
        query = select(Product).where(Product.in_stock == "true")
        
        if category:
            query = query.where(Product.category == category)
        if min_price is not None:
            query = query.where(Product.price >= min_price)
        if max_price is not None:
            query = query.where(Product.price <= max_price)
        
        # Mix trending and popular
        query = query.order_by(
            desc(Product.trending_score * 0.6 + Product.rating * 0.4)
        ).limit(count)
        
        result = await self.db.execute(query)
        products = result.scalars().all()
        
        return [
            ProductResponse(
                id=p.id,
                title=p.title,
                description=p.description,
                brand=p.brand,
                price=p.price,
                original_price=p.original_price,
                category=p.category,
                subcategory=p.subcategory,
                tags=p.tags or [],
                image_url=p.image_url,
                rating=p.rating,
                rating_count=p.rating_count,
                trending_score=p.trending_score,
                in_stock=p.in_stock == "true",
                created_at=p.created_at,
                recommendation_reason="Trending now" if p.trending_score > 0.5 else "Popular choice"
            )
            for p in products
        ]
    
    async def _get_content_based_candidates(
        self,
        taste_vector: List[float],
        count: int
    ) -> List[Tuple[str, float]]:
        """Get candidates based on taste vector similarity."""
        return self.vector_store.search_similar_with_scores(
            embedding=taste_vector,
            k=count
        )
    
    async def _get_collaborative_candidates(
        self,
        user_id: UUID,
        count: int
    ) -> List[Tuple[str, float]]:
        """
        Get candidates using item-based collaborative filtering.
        
        Finds products purchased by similar users.
        """
        # Get user's recent interactions
        user_interactions = await self.db.execute(
            select(Interaction.product_id)
            .where(Interaction.user_id == user_id)
            .where(Interaction.event_type.in_(["purchase", "cart", "like"]))
            .order_by(Interaction.timestamp.desc())
            .limit(20)
        )
        user_product_ids = [str(r[0]) for r in user_interactions.all()]
        
        if not user_product_ids:
            return []
        
        # Find users who interacted with same products
        similar_users = await self.db.execute(
            select(Interaction.user_id)
            .where(Interaction.product_id.in_([UUID(id) for id in user_product_ids]))
            .where(Interaction.user_id != user_id)
            .where(Interaction.event_type.in_(["purchase", "cart", "like"]))
            .group_by(Interaction.user_id)
            .having(func.count(Interaction.id) >= 2)
            .limit(50)
        )
        similar_user_ids = [r[0] for r in similar_users.all()]
        
        if not similar_user_ids:
            return []
        
        # Get products from similar users
        cf_products = await self.db.execute(
            select(
                Interaction.product_id,
                func.count(Interaction.id).label("score")
            )
            .where(Interaction.user_id.in_(similar_user_ids))
            .where(~Interaction.product_id.in_([UUID(id) for id in user_product_ids]))
            .where(Interaction.event_type.in_(["purchase", "cart"]))
            .group_by(Interaction.product_id)
            .order_by(desc("score"))
            .limit(count)
        )
        
        return [(str(r[0]), r[1] / 10.0) for r in cf_products.all()]
    
    async def _get_affinity_candidates(
        self,
        category_affinities: dict,
        count: int
    ) -> List[Tuple[str, float]]:
        """Get candidates from user's preferred categories."""
        if not category_affinities:
            return []
        
        # Sort categories by affinity
        top_categories = sorted(
            category_affinities.items(),
            key=lambda x: x[1],
            reverse=True
        )[:3]
        
        candidates = []
        for category, affinity in top_categories:
            products = await self.db.execute(
                select(Product.id)
                .where(Product.category == category)
                .where(Product.in_stock == "true")
                .order_by(desc(Product.trending_score))
                .limit(count // 3)
            )
            for r in products.all():
                candidates.append((str(r[0]), affinity))
        
        return candidates
    
    async def _get_trending_candidates(
        self,
        count: int
    ) -> List[Tuple[str, float]]:
        """Get trending products."""
        products = await self.db.execute(
            select(Product.id, Product.trending_score)
            .where(Product.in_stock == "true")
            .where(Product.trending_score > 0)
            .order_by(desc(Product.trending_score))
            .limit(count)
        )
        return [(str(r[0]), r[1]) for r in products.all()]
    
    async def _apply_diversity_filter(
        self,
        products: List[Tuple[str, float]],
        diversity_level: float
    ) -> List[Tuple[str, float]]:
        """
        Apply diversity filter to avoid showing too similar items.
        
        Uses Maximal Marginal Relevance (MMR) approach.
        """
        if len(products) <= 1 or diversity_level == 0:
            return products
        
        # Fetch embeddings for products
        product_ids = [pid for pid, _ in products[:50]]
        result = await self.db.execute(
            select(Product.id, Product.embedding, Product.category)
            .where(Product.id.in_([UUID(pid) for pid in product_ids]))
        )
        product_data = {str(r[0]): (r[1], r[2]) for r in result.all()}
        
        # Category diversification
        selected = []
        category_counts = {}
        max_per_category = max(2, int(len(products) * (1 - diversity_level) / 5))
        
        for product_id, score in products:
            if product_id not in product_data:
                continue
            
            _, category = product_data[product_id]
            current_count = category_counts.get(category, 0)
            
            if current_count < max_per_category:
                selected.append((product_id, score))
                category_counts[category] = current_count + 1
        
        return selected
    
    def _generate_explanation(self, reasons: List[str], product: Product) -> str:
        """Generate human-readable explanation for recommendation."""
        if "taste_match" in reasons:
            return "Matches your taste preferences"
        elif "cf" in reasons:
            return "Customers like you also loved this"
        elif "category_affinity" in reasons:
            return f"Top pick in {product.category}"
        elif "trending" in reasons:
            return "Trending now"
        else:
            return "Recommended for you"
    
    async def update_user_taste_vector(
        self,
        user: User,
        product: Product,
        event_type: str
    ):
        """Update user's taste vector based on interaction."""
        if not product.embedding:
            return
        
        event_weight = Interaction.get_event_weight(event_type)
        
        new_taste_vector = self.embedding_service.compute_user_taste_vector(
            current_vector=user.taste_vector,
            product_embedding=product.embedding,
            event_weight=event_weight
        )
        
        user.taste_vector = new_taste_vector
        
        # Update category affinities
        if user.category_affinities is None:
            user.category_affinities = {}
        
        category = product.category
        current_affinity = user.category_affinities.get(category, 0)
        
        # Increase affinity based on event
        affinity_boost = event_weight / 20.0
        new_affinity = min(1.0, current_affinity + affinity_boost)
        
        user.category_affinities[category] = new_affinity
        
        await self.db.commit()
