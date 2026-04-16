"""
ShopSense AI - Pydantic Schemas
"""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from enum import Enum


# ============== Auth Schemas ==============

class UserCreate(BaseModel):
    """Schema for user registration."""
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: Optional[str] = None


class UserLogin(BaseModel):
    """Schema for user login."""
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    """Schema for user response."""
    id: UUID
    email: str
    full_name: Optional[str]
    budget_min: float
    budget_max: float
    preferred_categories: List[str]
    created_at: datetime
    
    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    """Schema for JWT token response."""
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class UserUpdate(BaseModel):
    """Schema for updating user preferences."""
    full_name: Optional[str] = None
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    preferred_categories: Optional[List[str]] = None


# ============== Product Schemas ==============

class ProductBase(BaseModel):
    """Base product schema."""
    title: str
    description: Optional[str] = None
    brand: Optional[str] = None
    price: float
    original_price: Optional[float] = None
    category: str
    subcategory: Optional[str] = None
    tags: List[str] = []
    image_url: Optional[str] = None


class ProductCreate(ProductBase):
    """Schema for creating a product."""
    pass


class ProductResponse(ProductBase):
    """Schema for product response."""
    id: UUID
    rating: float
    rating_count: int
    trending_score: float
    in_stock: bool
    created_at: datetime
    
    # Recommendation context
    recommendation_reason: Optional[str] = None
    relevance_score: Optional[float] = None
    
    class Config:
        from_attributes = True


class ProductListResponse(BaseModel):
    """Schema for paginated product list."""
    products: List[ProductResponse]
    total: int
    page: int
    page_size: int
    has_more: bool


# ============== Interaction Schemas ==============

class EventTypeEnum(str, Enum):
    VIEW = "view"
    CLICK = "click"
    CART = "cart"
    PURCHASE = "purchase"
    LIKE = "like"
    DISLIKE = "dislike"
    SEARCH = "search"
    REMOVE_CART = "remove_cart"


class TrackEventRequest(BaseModel):
    """Schema for tracking user events."""
    product_id: UUID
    event_type: EventTypeEnum
    session_id: Optional[str] = None
    source: Optional[str] = None
    search_query: Optional[str] = None
    dwell_time_seconds: Optional[float] = None


class TrackEventResponse(BaseModel):
    """Schema for event tracking response."""
    success: bool
    event_id: UUID
    message: str


# ============== Recommendation Schemas ==============

class RecommendationRequest(BaseModel):
    """Schema for recommendation request."""
    count: int = Field(default=20, ge=1, le=100)
    category: Optional[str] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    include_trending: bool = True
    diversity_level: float = Field(default=0.3, ge=0, le=1)


class RecommendationResponse(BaseModel):
    """Schema for recommendation response."""
    products: List[ProductResponse]
    recommendation_type: str  # "personalized", "trending", "cold_start"
    generated_at: datetime


# ============== Chat Schemas ==============

class ChatMessage(BaseModel):
    """Schema for chat message."""
    role: str  # "user" or "assistant"
    content: str
    timestamp: Optional[datetime] = None
    products: Optional[List[ProductResponse]] = None


class ChatRequest(BaseModel):
    """Schema for chat request."""
    message: str
    session_id: Optional[str] = None
    history: List[ChatMessage] = []


class ChatResponse(BaseModel):
    """Schema for chat response."""
    message: str
    products: List[ProductResponse]
    filters_applied: dict
    intent: Optional[str] = None


# ============== Similar Products Schemas ==============

class SimilarProductsRequest(BaseModel):
    """Schema for similar products request."""
    product_id: Optional[UUID] = None
    image_base64: Optional[str] = None  # For visual search
    count: int = Field(default=10, ge=1, le=50)


class SimilarProductsResponse(BaseModel):
    """Schema for similar products response."""
    products: List[ProductResponse]
    search_type: str  # "text_similarity", "visual_similarity"
    source_product_id: Optional[UUID] = None


# ============== Trending Schemas ==============

class TrendingRequest(BaseModel):
    """Schema for trending products request."""
    category: Optional[str] = None
    time_window_hours: int = Field(default=24, ge=1, le=168)
    count: int = Field(default=10, ge=1, le=50)


class TrendingResponse(BaseModel):
    """Schema for trending products response."""
    products: List[ProductResponse]
    category: Optional[str]
    time_window_hours: int


# ============== Admin Schemas ==============

class MetricsResponse(BaseModel):
    """Schema for admin metrics."""
    total_users: int
    total_products: int
    total_interactions: int
    interactions_today: int
    ctr: float  # Click-through rate
    conversion_rate: float
    precision_at_k: Optional[float] = None
    top_categories: List[dict]
    hourly_interactions: List[dict]
