"""
ShopSense AI - Chat Router (Conversational Shopping Assistant)
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
from uuid import UUID

from app.database import get_db
from app.models.user import User
from app.routers.auth import get_optional_user
from app.schemas import ChatRequest, ChatResponse, ProductResponse

router = APIRouter(prefix="/chat", tags=["Chat Assistant"])


@router.post("", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Conversational shopping assistant.
    
    Capabilities:
    - Parse natural language queries
    - Extract intent (search, filter, compare, recommend)
    - Apply filters based on query
    - Return relevant products with explanations
    
    Examples:
    - "I want budget headphones under 2000"
    - "Show me gaming laptops with good reviews"
    - "Compare iPhone vs Samsung"
    - "What's trending in electronics?"
    """
    from app.services.chat_service import ChatService
    
    chat_service = ChatService(db)
    
    try:
        response = await chat_service.process_message(
            message=request.message,
            user=current_user,
            session_id=request.session_id,
            history=request.history
        )
        return response
    except Exception as e:
        # Fallback response
        return ChatResponse(
            message=f"I apologize, I'm having trouble understanding that. Could you try rephrasing? You can ask things like 'Show me gaming laptops under 80k' or 'What's trending in fashion?'",
            products=[],
            filters_applied={},
            intent="error"
        )


@router.post("/visual-search")
async def visual_search(
    image_base64: str,
    count: int = 10,
    current_user: Optional[User] = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Find products visually similar to an uploaded image.
    
    Uses CLIP embeddings for visual similarity matching.
    """
    from app.services.chat_service import ChatService
    
    chat_service = ChatService(db)
    
    try:
        products = await chat_service.visual_search(
            image_base64=image_base64,
            count=count,
            user=current_user
        )
        
        return {
            "products": products,
            "search_type": "visual_similarity",
            "message": f"Found {len(products)} visually similar products"
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Visual search failed: {str(e)}"
        )


@router.get("/suggestions")
async def get_suggestions(
    query: str = "",
    current_user: Optional[User] = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get chat suggestions based on partial query.
    
    Used for autocomplete in the chat interface.
    """
    suggestions = [
        "Show me wireless headphones under 5000",
        "What are the best gaming laptops?",
        "I need running shoes for daily use",
        "Show me trending products in electronics",
        "Find me budget smartphones with good cameras",
        "Compare MacBook vs Dell XPS",
        "What's new in fashion this week?",
        "I want a gift for someone who likes cooking"
    ]
    
    if query:
        # Filter suggestions based on query
        query_lower = query.lower()
        filtered = [s for s in suggestions if query_lower in s.lower()]
        return {"suggestions": filtered[:5]}
    
    return {"suggestions": suggestions[:5]}
