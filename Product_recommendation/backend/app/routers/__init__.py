"""
ShopSense AI - Routers Package
"""
from app.routers.auth import router as auth_router
from app.routers.products import router as products_router
from app.routers.recommendations import router as recommendations_router
from app.routers.chat import router as chat_router
from app.routers.admin import router as admin_router

__all__ = [
    "auth_router",
    "products_router", 
    "recommendations_router",
    "chat_router",
    "admin_router"
]
