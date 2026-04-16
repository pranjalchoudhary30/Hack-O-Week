"""
ShopSense AI - Trending Service
"""
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from datetime import datetime, timedelta
from typing import List, Optional
import math

from app.models.product import Product
from app.models.interaction import Interaction
from app.schemas import ProductResponse


class TrendingService:
    """
    Service for calculating and retrieving trending products.
    
    Trending score is based on:
    - Recent interaction velocity
    - Event type weights (purchases > clicks > views)
    - Time decay factor
    - Category normalization
    """
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_trending_products(
        self,
        category: Optional[str] = None,
        time_window_hours: int = 24,
        count: int = 10
    ) -> List[ProductResponse]:
        """Get trending products based on recent activity."""
        query = select(Product).where(
            Product.in_stock == "true",
            Product.trending_score > 0
        )
        
        if category:
            query = query.where(Product.category == category)
        
        query = query.order_by(desc(Product.trending_score)).limit(count)
        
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
                recommendation_reason=f"🔥 Trending in {p.category}"
            )
            for p in products
        ]
    
    async def recalculate_all_trending_scores(
        self,
        time_window_hours: int = 24
    ) -> int:
        """Recalculate trending scores for all products."""
        cutoff_time = datetime.utcnow() - timedelta(hours=time_window_hours)
        
        # Get interaction counts with weights
        interaction_query = select(
            Interaction.product_id,
            Interaction.event_type,
            func.count(Interaction.id).label("count"),
            func.max(Interaction.timestamp).label("latest")
        ).where(
            Interaction.timestamp >= cutoff_time
        ).group_by(
            Interaction.product_id,
            Interaction.event_type
        )
        
        interaction_result = await self.db.execute(interaction_query)
        interactions = interaction_result.all()
        
        # Calculate scores per product
        product_scores = {}
        product_latest = {}
        
        event_weights = {
            "view": 1.0,
            "click": 2.0,
            "cart": 4.0,
            "purchase": 10.0,
            "like": 3.0
        }
        
        for product_id, event_type, count, latest in interactions:
            pid = str(product_id)
            weight = event_weights.get(event_type, 1.0)
            
            if pid not in product_scores:
                product_scores[pid] = 0
                product_latest[pid] = latest
            
            product_scores[pid] += count * weight
            
            if latest > product_latest[pid]:
                product_latest[pid] = latest
        
        # Apply time decay
        now = datetime.utcnow()
        for pid in product_scores:
            hours_ago = (now - product_latest[pid]).total_seconds() / 3600
            decay = math.exp(-0.1 * hours_ago)  # Exponential decay
            product_scores[pid] *= decay
        
        # Normalize scores (0-1 range)
        if product_scores:
            max_score = max(product_scores.values())
            if max_score > 0:
                for pid in product_scores:
                    product_scores[pid] /= max_score
        
        # Update products
        updated = 0
        for pid, score in product_scores.items():
            from uuid import UUID
            result = await self.db.execute(
                select(Product).where(Product.id == UUID(pid))
            )
            product = result.scalar_one_or_none()
            if product:
                product.trending_score = score
                updated += 1
        
        # Reset scores for products with no interactions
        all_products = await self.db.execute(select(Product))
        for product in all_products.scalars():
            pid = str(product.id)
            if pid not in product_scores and product.trending_score > 0:
                # Apply decay to old trending score
                product.trending_score *= 0.5
                if product.trending_score < 0.01:
                    product.trending_score = 0
        
        await self.db.commit()
        
        return updated
    
    async def get_category_trends(self) -> List[dict]:
        """Get trending categories based on interaction velocity."""
        cutoff_time = datetime.utcnow() - timedelta(hours=24)
        
        query = select(
            Product.category,
            func.count(Interaction.id).label("interaction_count")
        ).join(
            Interaction, Product.id == Interaction.product_id
        ).where(
            Interaction.timestamp >= cutoff_time
        ).group_by(
            Product.category
        ).order_by(
            desc("interaction_count")
        ).limit(10)
        
        result = await self.db.execute(query)
        
        return [
            {"category": cat, "interactions": count}
            for cat, count in result.all()
        ]
