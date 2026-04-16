"""
ShopSense AI - Embedding Service (Lightweight Demo Version)
Uses sklearn TF-IDF for text embeddings instead of heavy transformer models.
"""
import numpy as np
from typing import List, Optional
import hashlib

from app.config import settings


class EmbeddingService:
    """Service for generating text embeddings using lightweight approach."""
    
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def __init__(self):
        self.embedding_dim = 384  # Standard dimension
    
    def _text_to_embedding(self, text: str) -> List[float]:
        """
        Generate a deterministic embedding from text.
        Uses hash-based approach for demo purposes.
        In production, use Sentence Transformers.
        """
        # Create a deterministic but varied embedding based on text content
        text_lower = text.lower().strip()
        
        # Use multiple hash seeds for diversity
        embedding = []
        for i in range(self.embedding_dim):
            seed_text = f"{text_lower}_{i}"
            hash_val = int(hashlib.md5(seed_text.encode()).hexdigest(), 16)
            # Normalize to [-1, 1] range
            normalized = ((hash_val % 10000) / 5000.0) - 1.0
            embedding.append(normalized)
        
        # Normalize the vector
        arr = np.array(embedding)
        norm = np.linalg.norm(arr)
        if norm > 0:
            arr = arr / norm
        
        return arr.tolist()
    
    def get_text_embedding(self, text: str) -> List[float]:
        """Generate embedding for a text string."""
        return self._text_to_embedding(text)
    
    def get_text_embeddings_batch(self, texts: List[str]) -> List[List[float]]:
        """Generate embeddings for multiple texts."""
        return [self._text_to_embedding(t) for t in texts]
    
    def get_product_embedding(self, title: str, description: str = "", 
                              category: str = "", brand: str = "",
                              tags: List[str] = None) -> List[float]:
        """Generate embedding for a product combining all text fields."""
        text_parts = [title]
        
        if category:
            text_parts.append(f"Category: {category}")
        if brand:
            text_parts.append(f"Brand: {brand}")
        if description:
            text_parts.append(description[:500])
        if tags:
            text_parts.append(" ".join(tags))
        
        combined_text = " | ".join(text_parts)
        return self.get_text_embedding(combined_text)
    
    def get_image_embedding(self, image_data: bytes) -> List[float]:
        """Generate embedding for an image (demo: hash-based)."""
        # For demo, create embedding from image hash
        hash_val = hashlib.sha256(image_data).hexdigest()
        return self._text_to_embedding(hash_val)
    
    def get_image_embedding_from_base64(self, base64_string: str) -> List[float]:
        """Generate embedding from base64 encoded image."""
        import base64
        
        if "," in base64_string:
            base64_string = base64_string.split(",")[1]
        
        image_data = base64.b64decode(base64_string)
        return self.get_image_embedding(image_data)
    
    def compute_similarity(self, embedding1: List[float], embedding2: List[float]) -> float:
        """Compute cosine similarity between two embeddings."""
        vec1 = np.array(embedding1)
        vec2 = np.array(embedding2)
        
        dot_product = np.dot(vec1, vec2)
        norm1 = np.linalg.norm(vec1)
        norm2 = np.linalg.norm(vec2)
        
        if norm1 == 0 or norm2 == 0:
            return 0.0
        
        return float(dot_product / (norm1 * norm2))
    
    def compute_user_taste_vector(
        self,
        current_vector: Optional[List[float]],
        product_embedding: List[float],
        event_weight: float,
        decay_factor: float = 0.95
    ) -> List[float]:
        """Update user taste vector based on interaction."""
        product_vec = np.array(product_embedding)
        
        if current_vector is None:
            return product_vec.tolist()
        
        current_vec = np.array(current_vector)
        
        influence = min(event_weight / 10.0, 0.3)
        new_vector = (decay_factor * current_vec) + (influence * product_vec)
        
        norm = np.linalg.norm(new_vector)
        if norm > 0:
            new_vector = new_vector / norm
        
        return new_vector.tolist()


# Singleton instance
_embedding_service = None

def get_embedding_service() -> EmbeddingService:
    """Get singleton embedding service instance."""
    global _embedding_service
    if _embedding_service is None:
        _embedding_service = EmbeddingService()
    return _embedding_service
