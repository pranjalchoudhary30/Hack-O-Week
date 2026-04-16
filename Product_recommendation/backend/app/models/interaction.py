"""
ShopSense AI - Interaction Model
"""
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
import enum


from app.database import Base


class EventType(str, enum.Enum):
    """Types of user interactions."""
    VIEW = "view"
    CLICK = "click"
    ADD_TO_CART = "cart"
    PURCHASE = "purchase"
    LIKE = "like"
    DISLIKE = "dislike"
    SEARCH = "search"
    REMOVE_FROM_CART = "remove_cart"


class Interaction(Base):
    """User-Product interaction for recommendation training."""
    
    __tablename__ = "interactions"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    
    # Foreign keys
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False, index=True)
    product_id = Column(String(36), ForeignKey("products.id"), nullable=False, index=True)
    
    # Event details
    event_type = Column(String(50), nullable=False, index=True)
    
    # Session tracking
    session_id = Column(String(255), nullable=True, index=True)
    
    # Context
    source = Column(String(100), nullable=True)  # "home_feed", "search", "similar", "chat"
    search_query = Column(String(500), nullable=True)
    
    # Engagement metrics
    dwell_time_seconds = Column(Float, nullable=True)  # Time spent viewing
    
    # Timestamp
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Relationships
    user = relationship("User", back_populates="interactions")
    product = relationship("Product", back_populates="interactions")
    
    def __repr__(self):
        return f"<Interaction {self.event_type} user={self.user_id} product={self.product_id}>"
    
    def to_dict(self):
        """Convert to dictionary for API responses."""
        return {
            "id": str(self.id),
            "user_id": str(self.user_id),
            "product_id": str(self.product_id),
            "event_type": self.event_type,
            "session_id": self.session_id,
            "source": self.source,
            "timestamp": self.timestamp.isoformat() if self.timestamp else None
        }
    
    @staticmethod
    def get_event_weight(event_type: str) -> float:
        """Get weight for different event types for recommendation scoring."""
        weights = {
            EventType.VIEW.value: 1.0,
            EventType.CLICK.value: 2.0,
            EventType.ADD_TO_CART.value: 4.0,
            EventType.PURCHASE.value: 10.0,
            EventType.LIKE.value: 3.0,
            EventType.DISLIKE.value: -5.0,
            EventType.SEARCH.value: 0.5,
            EventType.REMOVE_FROM_CART.value: -2.0
        }
        return weights.get(event_type, 1.0)
