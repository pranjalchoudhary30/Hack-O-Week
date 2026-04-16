"""
ShopSense AI - Admin Router
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, text
from datetime import datetime, timedelta
from typing import Optional

from app.database import get_db
from app.models.user import User
from app.models.product import Product
from app.models.interaction import Interaction
from app.routers.auth import get_current_user
from app.schemas import MetricsResponse

router = APIRouter(prefix="/admin", tags=["Admin"])


async def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Dependency to require admin access."""
    if current_user.is_admin != "true":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user


@router.get("/metrics", response_model=MetricsResponse)
async def get_metrics(
    admin_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    """
    Get platform metrics for admin dashboard.
    
    Includes:
    - User counts
    - Product counts
    - Interaction stats
    - CTR and conversion rates
    - Top categories
    - Hourly activity
    """
    # Total counts
    users_result = await db.execute(select(func.count(User.id)))
    total_users = users_result.scalar()
    
    products_result = await db.execute(select(func.count(Product.id)))
    total_products = products_result.scalar()
    
    interactions_result = await db.execute(select(func.count(Interaction.id)))
    total_interactions = interactions_result.scalar()
    
    # Today's interactions
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_result = await db.execute(
        select(func.count(Interaction.id))
        .where(Interaction.timestamp >= today)
    )
    interactions_today = today_result.scalar()
    
    # CTR calculation (clicks / views)
    views_result = await db.execute(
        select(func.count(Interaction.id))
        .where(Interaction.event_type == "view")
    )
    views = views_result.scalar() or 1
    
    clicks_result = await db.execute(
        select(func.count(Interaction.id))
        .where(Interaction.event_type == "click")
    )
    clicks = clicks_result.scalar() or 0
    
    ctr = round((clicks / views) * 100, 2)
    
    # Conversion rate (purchases / clicks)
    purchases_result = await db.execute(
        select(func.count(Interaction.id))
        .where(Interaction.event_type == "purchase")
    )
    purchases = purchases_result.scalar() or 0
    
    conversion_rate = round((purchases / max(clicks, 1)) * 100, 2)
    
    # Top categories
    top_cats_result = await db.execute(
        select(
            Product.category,
            func.count(Interaction.id).label("count")
        )
        .join(Interaction, Product.id == Interaction.product_id)
        .group_by(Product.category)
        .order_by(func.count(Interaction.id).desc())
        .limit(10)
    )
    top_categories = [
        {"category": cat, "interactions": count}
        for cat, count in top_cats_result.all()
    ]
    
    # Hourly interactions (last 24 hours)
    hourly_data = []
    for i in range(24):
        hour_start = datetime.utcnow() - timedelta(hours=24-i)
        hour_end = hour_start + timedelta(hours=1)
        
        hour_result = await db.execute(
            select(func.count(Interaction.id))
            .where(
                Interaction.timestamp >= hour_start,
                Interaction.timestamp < hour_end
            )
        )
        count = hour_result.scalar() or 0
        hourly_data.append({
            "hour": hour_start.strftime("%H:00"),
            "count": count
        })
    
    return MetricsResponse(
        total_users=total_users,
        total_products=total_products,
        total_interactions=total_interactions,
        interactions_today=interactions_today,
        ctr=ctr,
        conversion_rate=conversion_rate,
        top_categories=top_categories,
        hourly_interactions=hourly_data
    )


@router.get("/recommendations/explain")
async def explain_recommendations(
    user_id: str,
    admin_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    """
    Get explainability panel for a user's recommendations.
    
    Shows:
    - User's taste vector
    - Category affinities
    - Recent interactions
    - How recommendations were generated
    """
    from uuid import UUID
    
    user_result = await db.execute(
        select(User).where(User.id == UUID(user_id))
    )
    user = user_result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get recent interactions
    interactions_result = await db.execute(
        select(Interaction, Product)
        .join(Product, Interaction.product_id == Product.id)
        .where(Interaction.user_id == user.id)
        .order_by(Interaction.timestamp.desc())
        .limit(20)
    )
    recent_interactions = interactions_result.all()
    
    return {
        "user_id": str(user.id),
        "email": user.email,
        "taste_vector_dimensions": len(user.taste_vector) if user.taste_vector else 0,
        "category_affinities": user.category_affinities or {},
        "preferred_categories": user.preferred_categories or [],
        "budget_range": {
            "min": user.budget_min,
            "max": user.budget_max
        },
        "recent_interactions": [
            {
                "product_id": str(interaction.product_id),
                "product_title": product.title,
                "event_type": interaction.event_type,
                "timestamp": interaction.timestamp.isoformat(),
                "source": interaction.source
            }
            for interaction, product in recent_interactions
        ],
        "recommendation_factors": {
            "taste_similarity_weight": 0.4,
            "collaborative_weight": 0.3,
            "trending_weight": 0.2,
            "diversity_weight": 0.1
        }
    }


@router.post("/update-trending")
async def update_trending_scores(
    admin_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    """
    Manually trigger trending score recalculation for all products.
    """
    from app.services.trending_service import TrendingService
    
    service = TrendingService(db)
    updated_count = await service.recalculate_all_trending_scores()
    
    return {
        "success": True,
        "message": f"Updated trending scores for {updated_count} products"
    }


@router.get("/ab-tests")
async def get_ab_tests(admin_user: User = Depends(require_admin)):
    """
    Get A/B test configurations.
    """
    # Placeholder for A/B testing system
    return {
        "tests": [
            {
                "id": "reco_algo_v2",
                "name": "Recommendation Algorithm v2",
                "status": "running",
                "control": {"weight": 0.5, "algorithm": "hybrid_v1"},
                "treatment": {"weight": 0.5, "algorithm": "hybrid_v2"},
                "metrics": {
                    "control_ctr": 3.2,
                    "treatment_ctr": 3.8,
                    "lift": "+18.7%"
                }
            }
        ]
    }


@router.get("/stats/realtime")
async def get_realtime_stats(
    admin_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    """
    Get real-time statistics for dashboard.
    """
    # Last 5 minutes
    five_min_ago = datetime.utcnow() - timedelta(minutes=5)
    
    recent_result = await db.execute(
        select(
            Interaction.event_type,
            func.count(Interaction.id).label("count")
        )
        .where(Interaction.timestamp >= five_min_ago)
        .group_by(Interaction.event_type)
    )
    recent_events = {row[0]: row[1] for row in recent_result.all()}
    
    # Active sessions (rough estimate)
    active_sessions_result = await db.execute(
        select(func.count(func.distinct(Interaction.session_id)))
        .where(Interaction.timestamp >= five_min_ago)
    )
    active_sessions = active_sessions_result.scalar() or 0
    
    return {
        "timestamp": datetime.utcnow().isoformat(),
        "last_5_minutes": {
            "views": recent_events.get("view", 0),
            "clicks": recent_events.get("click", 0),
            "cart_adds": recent_events.get("cart", 0),
            "purchases": recent_events.get("purchase", 0)
        },
        "active_sessions": active_sessions
    }
