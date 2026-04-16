"""
ShopSense AI - Recommendations Router
"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID

from app.database import get_db, get_redis, SessionManager
from app.models.product import Product
from app.models.user import User
from app.models.interaction import Interaction, EventType
from app.routers.auth import get_current_user, get_optional_user
from app.schemas import (
    RecommendationRequest, RecommendationResponse,
    TrackEventRequest, TrackEventResponse,
    TrendingRequest, TrendingResponse,
    ProductResponse
)

router = APIRouter(prefix="", tags=["Recommendations"])


@router.get("/recommend", response_model=RecommendationResponse)
async def get_recommendations(
    count: int = Query(20, ge=1, le=100),
    category: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    include_trending: bool = True,
    diversity_level: float = Query(0.3, ge=0, le=1),
    current_user: Optional[User] = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get personalized product recommendations.
    
    For authenticated users: Uses taste vector + interaction history
    For anonymous users: Uses trending + popularity (cold start)
    """
    from app.services.recommendation_engine import RecommendationEngine
    
    engine = RecommendationEngine(db)
    
    if current_user:
        # Personalized recommendations
        products = await engine.get_personalized_recommendations(
            user=current_user,
            count=count,
            category=category,
            min_price=min_price or current_user.budget_min,
            max_price=max_price or current_user.budget_max,
            diversity_level=diversity_level,
            include_trending=include_trending
        )
        recommendation_type = "personalized"
    else:
        # Cold start - trending and popular
        products = await engine.get_cold_start_recommendations(
            count=count,
            category=category,
            min_price=min_price,
            max_price=max_price
        )
        recommendation_type = "cold_start"
    
    return RecommendationResponse(
        products=products,
        recommendation_type=recommendation_type,
        generated_at=datetime.utcnow()
    )


@router.post("/track-event", response_model=TrackEventResponse)
async def track_event(
    event: TrackEventRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Track user interaction events for recommendation training.
    
    Events are used to:
    - Update user taste vector
    - Train collaborative filtering
    - Calculate trending scores
    - Generate recommendation explanations
    """
    from app.services.recommendation_engine import RecommendationEngine
    
    # Create interaction record
    interaction = Interaction(
        user_id=current_user.id if current_user else None,
        product_id=event.product_id,
        event_type=event.event_type.value,
        session_id=event.session_id,
        source=event.source,
        search_query=event.search_query,
        dwell_time_seconds=event.dwell_time_seconds
    )
    
    db.add(interaction)
    
    # Update product metrics
    product_result = await db.execute(
        select(Product).where(Product.id == event.product_id)
    )
    product = product_result.scalar_one_or_none()
    
    if product:
        if event.event_type.value == "view":
            product.view_count += 1
        elif event.event_type.value == "click":
            product.click_count += 1
        elif event.event_type.value == "purchase":
            product.purchase_count += 1
    
    await db.commit()
    await db.refresh(interaction)
    
    # Update user taste vector asynchronously
    if current_user and product:
        engine = RecommendationEngine(db)
        await engine.update_user_taste_vector(
            user=current_user,
            product=product,
            event_type=event.event_type.value
        )
    
    # Update session in Redis
    if event.session_id:
        redis = await get_redis()
        session_manager = SessionManager(redis)
        await session_manager.add_viewed_product(event.session_id, str(event.product_id))
    
    return TrackEventResponse(
        success=True,
        event_id=interaction.id,
        message=f"Event {event.event_type.value} tracked successfully"
    )


@router.get("/trending", response_model=TrendingResponse)
async def get_trending(
    category: Optional[str] = None,
    time_window_hours: int = Query(24, ge=1, le=168),
    count: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db)
):
    """
    Get trending products based on recent interactions.
    
    Trending score is calculated based on:
    - Recent views, clicks, purchases
    - Velocity of interactions
    - Category-specific boosts
    """
    from app.services.trending_service import TrendingService
    
    service = TrendingService(db)
    products = await service.get_trending_products(
        category=category,
        time_window_hours=time_window_hours,
        count=count
    )
    
    return TrendingResponse(
        products=products,
        category=category,
        time_window_hours=time_window_hours
    )


@router.get("/for-you")
async def get_for_you_feed(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get personalized "For You" feed with mixed content.
    
    Combines:
    - Personalized recommendations
    - Trending items
    - New arrivals in preferred categories
    - Items similar to recent views
    """
    from app.services.recommendation_engine import RecommendationEngine
    
    engine = RecommendationEngine(db)
    
    # Get different recommendation types
    personalized = await engine.get_personalized_recommendations(
        user=current_user,
        count=int(page_size * 0.5),
        min_price=current_user.budget_min,
        max_price=current_user.budget_max
    )
    
    trending = await engine.get_cold_start_recommendations(
        count=int(page_size * 0.3)
    )
    
    # Get items similar to recent views
    recent_interactions = await db.execute(
        select(Interaction)
        .where(Interaction.user_id == current_user.id)
        .order_by(Interaction.timestamp.desc())
        .limit(5)
    )
    recent = recent_interactions.scalars().all()
    
    similar = []
    if recent:
        from app.services.vector_store import get_vector_store
        vector_store = get_vector_store()
        
        for interaction in recent[:2]:
            product_result = await db.execute(
                select(Product).where(Product.id == interaction.product_id)
            )
            product = product_result.scalar_one_or_none()
            if product and product.embedding:
                similar_ids = await vector_store.search_similar(
                    embedding=product.embedding,
                    k=3,
                    exclude_ids=[str(product.id)]
                )
                if similar_ids:
                    similar_products = await db.execute(
                        select(Product).where(Product.id.in_([UUID(id) for id in similar_ids]))
                    )
                    for p in similar_products.scalars():
                        similar.append(ProductResponse(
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
                            recommendation_reason=f"Similar to {product.title[:30]}..."
                        ))
    
    # Combine and deduplicate
    seen_ids = set()
    combined = []
    
    for product in personalized + trending + similar:
        if product.id not in seen_ids:
            seen_ids.add(product.id)
            combined.append(product)
    
    # Paginate
    start = (page - 1) * page_size
    end = start + page_size
    page_products = combined[start:end]
    
    return {
        "products": page_products,
        "page": page,
        "page_size": page_size,
        "has_more": end < len(combined),
        "sections": {
            "personalized_count": len(personalized),
            "trending_count": len(trending),
            "similar_count": len(similar)
        }
    }
