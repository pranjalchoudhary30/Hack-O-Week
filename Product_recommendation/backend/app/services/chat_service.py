"""
ShopSense AI - Chat Service (Conversational Shopping Assistant)
"""
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, and_
from typing import List, Optional, Dict, Any
import json
import re

from app.models.product import Product
from app.models.user import User
from app.schemas import ChatMessage, ChatResponse, ProductResponse
from app.services.embedding_service import get_embedding_service
from app.services.vector_store import get_vector_store
from app.config import settings


class ChatService:
    """
    Conversational shopping assistant using LLM for intent parsing.
    
    Capabilities:
    - Parse natural language queries
    - Extract filters (category, price, brand)
    - Semantic search with embeddings
    - Generate explanatory responses
    """
    
    def __init__(self, db: AsyncSession):
        self.db = db
        self.embedding_service = get_embedding_service()
        self.vector_store = get_vector_store()
    
    async def process_message(
        self,
        message: str,
        user: Optional[User] = None,
        session_id: Optional[str] = None,
        history: List[ChatMessage] = None
    ) -> ChatResponse:
        """
        Process a chat message and return products with explanation.
        """
        # Extract intent and filters
        intent, filters = await self._parse_intent(message)
        
        # Get products based on intent
        products = await self._get_products_for_intent(
            intent=intent,
            filters=filters,
            user=user
        )
        
        # Generate response message
        response_message = self._generate_response(
            intent=intent,
            filters=filters,
            products=products,
            original_query=message
        )
        
        return ChatResponse(
            message=response_message,
            products=products,
            filters_applied=filters,
            intent=intent
        )
    
    async def _parse_intent(self, message: str) -> tuple[str, Dict[str, Any]]:
        """
        Parse user intent and extract filters from natural language.
        
        Uses pattern matching + LLM for complex queries.
        """
        message_lower = message.lower()
        filters = {}
        intent = "search"
        
        # Price extraction patterns
        price_patterns = [
            r'under\s*(?:rs\.?|₹|inr)?\s*(\d+(?:,\d+)?(?:k)?)',
            r'below\s*(?:rs\.?|₹|inr)?\s*(\d+(?:,\d+)?(?:k)?)',
            r'less than\s*(?:rs\.?|₹|inr)?\s*(\d+(?:,\d+)?(?:k)?)',
            r'within\s*(?:rs\.?|₹|inr)?\s*(\d+(?:,\d+)?(?:k)?)',
            r'budget\s*(?:of)?\s*(?:rs\.?|₹|inr)?\s*(\d+(?:,\d+)?(?:k)?)',
            r'(?:rs\.?|₹|inr)\s*(\d+(?:,\d+)?(?:k)?)\s*(?:to|-)\s*(?:rs\.?|₹|inr)?\s*(\d+(?:,\d+)?(?:k)?)',
        ]
        
        for pattern in price_patterns:
            match = re.search(pattern, message_lower)
            if match:
                groups = match.groups()
                if len(groups) == 2 and groups[1]:
                    # Range
                    filters["min_price"] = self._parse_price(groups[0])
                    filters["max_price"] = self._parse_price(groups[1])
                else:
                    # Max only
                    filters["max_price"] = self._parse_price(groups[0])
                break
        
        # Category extraction
        categories = {
            "electronics": ["electronics", "gadgets", "tech", "electronic"],
            "laptops": ["laptop", "laptops", "notebook", "notebooks", "macbook"],
            "phones": ["phone", "phones", "smartphone", "mobile", "iphone", "android"],
            "headphones": ["headphone", "headphones", "earphone", "earphones", "earbuds", "headset", "audio"],
            "fashion": ["fashion", "clothing", "clothes", "dress", "shirt", "pants", "apparel"],
            "shoes": ["shoes", "shoe", "sneakers", "footwear", "boots", "sandals"],
            "home": ["home", "furniture", "decor", "kitchen", "appliance"],
            "gaming": ["gaming", "game", "gamer", "console", "playstation", "xbox"],
            "watches": ["watch", "watches", "smartwatch"],
            "beauty": ["beauty", "makeup", "skincare", "cosmetics"],
        }
        
        for category, keywords in categories.items():
            if any(kw in message_lower for kw in keywords):
                filters["category"] = category
                break
        
        # Brand extraction (common brands)
        brands = ["apple", "samsung", "sony", "lg", "dell", "hp", "lenovo", 
                  "nike", "adidas", "puma", "boat", "jbl", "bose", "oneplus"]
        for brand in brands:
            if brand in message_lower:
                filters["brand"] = brand.title()
                break
        
        # Intent detection
        if any(word in message_lower for word in ["trending", "popular", "hot", "best selling"]):
            intent = "trending"
        elif any(word in message_lower for word in ["compare", "vs", "versus", "difference"]):
            intent = "compare"
        elif any(word in message_lower for word in ["recommend", "suggest", "for me", "should i"]):
            intent = "recommend"
        elif any(word in message_lower for word in ["similar", "like this", "alternatives"]):
            intent = "similar"
        elif any(word in message_lower for word in ["new", "latest", "just launched"]):
            intent = "new_arrivals"
        
        # Store search query for semantic search
        filters["search_query"] = message
        
        return intent, filters
    
    def _parse_price(self, price_str: str) -> float:
        """Parse price string to float."""
        price_str = price_str.replace(",", "")
        
        if price_str.lower().endswith("k"):
            return float(price_str[:-1]) * 1000
        
        return float(price_str)
    
    async def _get_products_for_intent(
        self,
        intent: str,
        filters: Dict[str, Any],
        user: Optional[User] = None
    ) -> List[ProductResponse]:
        """Get products based on parsed intent and filters."""
        query = select(Product).where(Product.in_stock == "true")
        
        # Apply filters
        if "category" in filters:
            query = query.where(
                or_(
                    Product.category.ilike(f"%{filters['category']}%"),
                    Product.subcategory.ilike(f"%{filters['category']}%")
                )
            )
        
        if "brand" in filters:
            query = query.where(Product.brand.ilike(f"%{filters['brand']}%"))
        
        if "min_price" in filters:
            query = query.where(Product.price >= filters["min_price"])
        
        if "max_price" in filters:
            query = query.where(Product.price <= filters["max_price"])
        
        # Intent-specific handling
        if intent == "trending":
            query = query.order_by(Product.trending_score.desc())
        elif intent == "new_arrivals":
            query = query.order_by(Product.created_at.desc())
        else:
            # Semantic search using embeddings
            search_query = filters.get("search_query", "")
            if search_query:
                # Get products via vector search first
                query_embedding = self.embedding_service.get_text_embedding(search_query)
                similar_ids = await self.vector_store.search_similar(
                    embedding=query_embedding,
                    k=30
                )
                
                if similar_ids:
                    # Filter by similar products
                    from uuid import UUID
                    similar_uuids = [UUID(id) for id in similar_ids]
                    query = query.where(Product.id.in_(similar_uuids))
        
        query = query.limit(20)
        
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
                created_at=p.created_at
            )
            for p in products
        ]
    
    def _generate_response(
        self,
        intent: str,
        filters: Dict[str, Any],
        products: List[ProductResponse],
        original_query: str
    ) -> str:
        """Generate natural language response."""
        if not products:
            return f"I couldn't find any products matching '{original_query}'. Try broadening your search or adjusting filters!"
        
        count = len(products)
        
        # Build filter description
        filter_parts = []
        if "category" in filters:
            filter_parts.append(f"in {filters['category']}")
        if "brand" in filters:
            filter_parts.append(f"by {filters['brand']}")
        if "max_price" in filters:
            filter_parts.append(f"under ₹{int(filters['max_price']):,}")
        if "min_price" in filters:
            filter_parts.append(f"above ₹{int(filters['min_price']):,}")
        
        filter_desc = " ".join(filter_parts) if filter_parts else ""
        
        # Intent-specific responses
        if intent == "trending":
            return f"🔥 Here are {count} trending products{' ' + filter_desc if filter_desc else ''}! These are popular right now."
        elif intent == "new_arrivals":
            return f"✨ Found {count} newly arrived products{' ' + filter_desc if filter_desc else ''}!"
        elif intent == "recommend":
            return f"Based on your preferences, I recommend these {count} products{' ' + filter_desc if filter_desc else ''}. Let me know if you'd like more options!"
        else:
            # Default search response
            top_product = products[0]
            price_range = f"₹{int(min(p.price for p in products)):,} - ₹{int(max(p.price for p in products)):,}"
            
            return f"Found {count} products{' ' + filter_desc if filter_desc else ''}! Prices range from {price_range}. Top pick: **{top_product.title}** at ₹{int(top_product.price):,}"
    
    async def visual_search(
        self,
        image_base64: str,
        count: int = 10,
        user: Optional[User] = None
    ) -> List[ProductResponse]:
        """Find visually similar products using CLIP embeddings."""
        # Get CLIP embedding for uploaded image
        clip_embedding = self.embedding_service.get_image_embedding_from_base64(image_base64)
        
        # Search in CLIP index
        clip_store = get_vector_store("clip")
        similar_ids = await clip_store.search_similar(
            embedding=clip_embedding,
            k=count
        )
        
        if not similar_ids:
            return []
        
        # Fetch products
        from uuid import UUID
        result = await self.db.execute(
            select(Product).where(Product.id.in_([UUID(id) for id in similar_ids]))
        )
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
                recommendation_reason="Visually similar to your image"
            )
            for p in products
        ]
