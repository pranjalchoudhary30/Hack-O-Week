"""
ShopSense AI - Products Router
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from typing import Optional, List
from uuid import UUID

from app.database import get_db
from app.models.product import Product
from app.models.user import User
from app.routers.auth import get_current_user, get_optional_user
from app.schemas import ProductResponse, ProductListResponse, SimilarProductsRequest, SimilarProductsResponse

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("", response_model=ProductListResponse)
async def list_products(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    category: Optional[str] = None,
    subcategory: Optional[str] = None,
    brand: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    search: Optional[str] = None,
    sort_by: str = Query("trending", regex="^(trending|price_low|price_high|newest|rating)$"),
    in_stock_only: bool = True,
    db: AsyncSession = Depends(get_db)
):
    """
    List products with filtering, sorting, and pagination.
    """
    query = select(Product)
    
    # Apply filters
    if category:
        query = query.where(Product.category == category)
    if subcategory:
        query = query.where(Product.subcategory == subcategory)
    if brand:
        query = query.where(Product.brand == brand)
    if min_price is not None:
        query = query.where(Product.price >= min_price)
    if max_price is not None:
        query = query.where(Product.price <= max_price)
    if in_stock_only:
        query = query.where(Product.in_stock == "true")
    if search:
        search_term = f"%{search}%"
        query = query.where(
            or_(
                Product.title.ilike(search_term),
                Product.description.ilike(search_term),
                Product.brand.ilike(search_term)
            )
        )
    
    # Get total count
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    # Apply sorting
    if sort_by == "trending":
        query = query.order_by(Product.trending_score.desc())
    elif sort_by == "price_low":
        query = query.order_by(Product.price.asc())
    elif sort_by == "price_high":
        query = query.order_by(Product.price.desc())
    elif sort_by == "newest":
        query = query.order_by(Product.created_at.desc())
    elif sort_by == "rating":
        query = query.order_by(Product.rating.desc())
    
    # Apply pagination
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)
    
    result = await db.execute(query)
    products = result.scalars().all()
    
    return ProductListResponse(
        products=[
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
                created_at=p.created_at
            )
            for p in products
        ],
        total=total,
        page=page,
        page_size=page_size,
        has_more=(offset + len(products)) < total
    )


@router.get("/categories")
async def get_categories(db: AsyncSession = Depends(get_db)):
    """Get all available categories with counts."""
    query = select(
        Product.category,
        func.count(Product.id).label("count")
    ).group_by(Product.category).order_by(func.count(Product.id).desc())
    
    result = await db.execute(query)
    categories = result.all()
    
    return {
        "categories": [
            {"name": cat, "count": count}
            for cat, count in categories
        ]
    }


@router.get("/brands")
async def get_brands(
    category: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """Get all available brands, optionally filtered by category."""
    query = select(
        Product.brand,
        func.count(Product.id).label("count")
    ).where(Product.brand.isnot(None))
    
    if category:
        query = query.where(Product.category == category)
    
    query = query.group_by(Product.brand).order_by(func.count(Product.id).desc()).limit(50)
    
    result = await db.execute(query)
    brands = result.all()
    
    return {
        "brands": [
            {"name": brand, "count": count}
            for brand, count in brands if brand
        ]
    }


@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(
    product_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Get a single product by ID."""
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalar_one_or_none()
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    return ProductResponse(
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
        created_at=product.created_at
    )


@router.get("/{product_id}/similar", response_model=SimilarProductsResponse)
async def get_similar_products(
    product_id: UUID,
    count: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db)
):
    """Get products similar to a given product using embeddings."""
    from app.services.vector_store import get_vector_store
    
    # Get source product
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalar_one_or_none()
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Use vector store for similarity search
    vector_store = get_vector_store()
    similar_ids = await vector_store.search_similar(
        embedding=product.embedding,
        k=count + 1,  # +1 to exclude self
        exclude_ids=[str(product_id)]
    )
    
    if not similar_ids:
        # Fallback: same category products
        fallback_query = select(Product).where(
            Product.category == product.category,
            Product.id != product_id
        ).order_by(Product.trending_score.desc()).limit(count)
        
        fallback_result = await db.execute(fallback_query)
        similar_products = fallback_result.scalars().all()
    else:
        # Fetch products by IDs
        similar_query = select(Product).where(
            Product.id.in_([UUID(id) for id in similar_ids])
        )
        result = await db.execute(similar_query)
        similar_products = result.scalars().all()
    
    return SimilarProductsResponse(
        products=[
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
                recommendation_reason="Similar to the product you're viewing"
            )
            for p in similar_products[:count]
        ],
        search_type="text_similarity",
        source_product_id=product_id
    )
