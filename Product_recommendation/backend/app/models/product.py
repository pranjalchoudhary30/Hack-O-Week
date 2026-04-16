"""
ShopSense AI - Product Model
"""
from sqlalchemy import Column, String, Float, DateTime, Text, JSON, Integer
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid

from app.database import Base


class Product(Base):
    """Product model with embedding support for recommendations."""
    
    __tablename__ = "products"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    
    # Basic info
    title = Column(String(500), nullable=False, index=True)
    description = Column(Text, nullable=True)
    brand = Column(String(255), nullable=True, index=True)
    
    # Pricing
    price = Column(Float, nullable=False, index=True)
    original_price = Column(Float, nullable=True)  # For discount calculation
    currency = Column(String(10), default="INR")
    
    # Categorization
    category = Column(String(255), nullable=False, index=True)
    subcategory = Column(String(255), nullable=True, index=True)
    tags = Column(JSON, default=list)  # ["wireless", "bluetooth", "gaming"]
    
    # Media
    image_url = Column(String(1000), nullable=True)
    additional_images = Column(JSON, default=list)
    
    # Embeddings - stored as JSON arrays
    embedding = Column(JSON, nullable=True)  # 384-dim text embedding
    clip_embedding = Column(JSON, nullable=True)  # 512-dim CLIP embedding
    
    # Metrics for trending/popularity
    view_count = Column(Integer, default=0)
    purchase_count = Column(Integer, default=0)
    click_count = Column(Integer, default=0)
    rating = Column(Float, default=0)
    rating_count = Column(Integer, default=0)
    
    # Trending score - updated periodically
    trending_score = Column(Float, default=0, index=True)
    
    # Stock
    in_stock = Column(String(10), default="true")
    stock_quantity = Column(Integer, default=100)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    interactions = relationship("Interaction", back_populates="product", lazy="dynamic")
    
    def __repr__(self):
        return f"<Product {self.title[:50]}>"
    
    def to_dict(self, include_embeddings=False):
        """Convert to dictionary for API responses."""
        data = {
            "id": str(self.id),
            "title": self.title,
            "description": self.description,
            "brand": self.brand,
            "price": self.price,
            "original_price": self.original_price,
            "currency": self.currency,
            "category": self.category,
            "subcategory": self.subcategory,
            "tags": self.tags or [],
            "image_url": self.image_url,
            "rating": self.rating,
            "rating_count": self.rating_count,
            "trending_score": self.trending_score,
            "in_stock": self.in_stock == "true",
            "created_at": self.created_at.isoformat() if self.created_at else None
        }
        
        if include_embeddings:
            data["embedding"] = self.embedding
            data["clip_embedding"] = self.clip_embedding
            
        return data
    
    @property
    def discount_percentage(self) -> float:
        """Calculate discount percentage."""
        if self.original_price and self.original_price > self.price:
            return round((1 - self.price / self.original_price) * 100, 1)
        return 0
