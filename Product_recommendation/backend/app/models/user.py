"""
ShopSense AI - User Model
"""
from sqlalchemy import Column, String, Float, DateTime, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid

from app.database import Base


class User(Base):
    """User model with taste profiling support."""
    
    __tablename__ = "users"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=True)
    
    # Budget preferences
    budget_min = Column(Float, default=0)
    budget_max = Column(Float, default=1000000)
    
    # Taste vector - 384 dimensions from sentence-transformers
    taste_vector = Column(JSON, nullable=True)  # Stored as JSON array
    
    # Category affinities - learned over time
    category_affinities = Column(JSON, default=dict)  # {"electronics": 0.8, "fashion": 0.3}
    
    # User preferences
    preferred_categories = Column(JSON, default=list)
    
    # Admin flag
    is_admin = Column(String(10), default="false")
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    last_active_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    interactions = relationship("Interaction", back_populates="user", lazy="dynamic")
    
    def __repr__(self):
        return f"<User {self.email}>"
    
    def to_dict(self):
        """Convert to dictionary for API responses."""
        return {
            "id": str(self.id),
            "email": self.email,
            "full_name": self.full_name,
            "budget_min": self.budget_min,
            "budget_max": self.budget_max,
            "preferred_categories": self.preferred_categories,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }
