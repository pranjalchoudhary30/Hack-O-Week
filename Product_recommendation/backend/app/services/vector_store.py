"""
ShopSense AI - Vector Store (NumPy-based for demo)
A lightweight vector store using NumPy for similarity search.
"""
import numpy as np
from typing import List, Optional, Dict, Tuple
import pickle
import os
from pathlib import Path


class VectorStore:
    """
    NumPy-based vector store for similarity search (demo version).
    For production, use FAISS or other optimized vector DBs.
    """
    
    def __init__(self, dimension: int = 384, index_type: str = "text"):
        self.dimension = dimension
        self.index_type = index_type
        self.vectors: Optional[np.ndarray] = None
        self.id_map: Dict[int, str] = {}  # idx -> product_id
        self.reverse_map: Dict[str, int] = {}  # product_id -> idx
    
    def add_embeddings(self, embeddings: List[List[float]], product_ids: List[str]):
        """Add embeddings to the store."""
        if not embeddings:
            return
        
        new_vectors = np.array(embeddings, dtype=np.float32)
        
        # Normalize for cosine similarity
        norms = np.linalg.norm(new_vectors, axis=1, keepdims=True)
        norms[norms == 0] = 1  # Avoid division by zero
        new_vectors = new_vectors / norms
        
        # Track mapping
        start_idx = len(self.id_map)
        for i, product_id in enumerate(product_ids):
            idx = start_idx + i
            self.id_map[idx] = product_id
            self.reverse_map[product_id] = idx
        
        # Add to vectors
        if self.vectors is None:
            self.vectors = new_vectors
        else:
            self.vectors = np.vstack([self.vectors, new_vectors])
    
    async def search_similar(
        self,
        embedding: List[float],
        k: int = 10,
        exclude_ids: List[str] = None
    ) -> List[str]:
        """Search for similar items. Returns list of product IDs."""
        if self.vectors is None or len(self.vectors) == 0:
            return []
        
        query = np.array(embedding, dtype=np.float32)
        norm = np.linalg.norm(query)
        if norm > 0:
            query = query / norm
        
        # Compute cosine similarity (dot product of normalized vectors)
        similarities = np.dot(self.vectors, query)
        
        # Get top k indices
        top_indices = np.argsort(similarities)[::-1]
        
        exclude_set = set(exclude_ids) if exclude_ids else set()
        results = []
        
        for idx in top_indices:
            product_id = self.id_map.get(int(idx))
            if product_id and product_id not in exclude_set:
                results.append(product_id)
                if len(results) >= k:
                    break
        
        return results
    
    def search_similar_with_scores(
        self,
        embedding: List[float],
        k: int = 10,
        exclude_ids: List[str] = None
    ) -> List[Tuple[str, float]]:
        """Search with similarity scores."""
        if self.vectors is None or len(self.vectors) == 0:
            return []
        
        query = np.array(embedding, dtype=np.float32)
        norm = np.linalg.norm(query)
        if norm > 0:
            query = query / norm
        
        similarities = np.dot(self.vectors, query)
        top_indices = np.argsort(similarities)[::-1]
        
        exclude_set = set(exclude_ids) if exclude_ids else set()
        results = []
        
        for idx in top_indices:
            product_id = self.id_map.get(int(idx))
            if product_id and product_id not in exclude_set:
                results.append((product_id, float(similarities[idx])))
                if len(results) >= k:
                    break
        
        return results
    
    def remove_embedding(self, product_id: str):
        """Remove reference (doesn't actually remove from array for simplicity)."""
        if product_id in self.reverse_map:
            del self.reverse_map[product_id]
    
    def save(self, path: str):
        """Save store to disk."""
        os.makedirs(os.path.dirname(path) if os.path.dirname(path) else ".", exist_ok=True)
        
        with open(f"{path}.pkl", "wb") as f:
            pickle.dump({
                "vectors": self.vectors,
                "id_map": self.id_map,
                "reverse_map": self.reverse_map,
                "dimension": self.dimension,
                "index_type": self.index_type
            }, f)
    
    def load(self, path: str) -> bool:
        """Load store from disk."""
        try:
            with open(f"{path}.pkl", "rb") as f:
                data = pickle.load(f)
                self.vectors = data["vectors"]
                self.id_map = data["id_map"]
                self.reverse_map = data["reverse_map"]
                self.dimension = data["dimension"]
                self.index_type = data["index_type"]
            return True
        except Exception as e:
            print(f"Failed to load index: {e}")
            return False
    
    @property
    def size(self) -> int:
        """Get number of vectors in store."""
        return len(self.vectors) if self.vectors is not None else 0


# Global instances
_text_vector_store: Optional[VectorStore] = None
_clip_vector_store: Optional[VectorStore] = None


def get_vector_store(store_type: str = "text") -> VectorStore:
    """Get vector store singleton."""
    global _text_vector_store, _clip_vector_store
    
    if store_type == "text":
        if _text_vector_store is None:
            _text_vector_store = VectorStore(dimension=384, index_type="text")
            index_path = Path("data/indices/text_index")
            if index_path.with_suffix(".pkl").exists():
                _text_vector_store.load(str(index_path))
        return _text_vector_store
    else:
        if _clip_vector_store is None:
            _clip_vector_store = VectorStore(dimension=512, index_type="clip")
            index_path = Path("data/indices/clip_index")
            if index_path.with_suffix(".pkl").exists():
                _clip_vector_store.load(str(index_path))
        return _clip_vector_store


async def rebuild_indexes_from_db(db_session):
    """Rebuild vector indexes from database."""
    from sqlalchemy import select
    from app.models.product import Product
    
    result = await db_session.execute(
        select(Product).where(Product.embedding.isnot(None))
    )
    products = result.scalars().all()
    
    if not products:
        print("No products with embeddings found")
        return
    
    # Rebuild text index
    text_store = get_vector_store("text")
    text_embeddings = []
    text_ids = []
    
    clip_store = get_vector_store("clip")
    clip_embeddings = []
    clip_ids = []
    
    for product in products:
        if product.embedding:
            text_embeddings.append(product.embedding)
            text_ids.append(str(product.id))
        
        if product.clip_embedding:
            clip_embeddings.append(product.clip_embedding)
            clip_ids.append(str(product.id))
    
    # Rebuild
    text_store.vectors = None
    text_store.id_map = {}
    text_store.reverse_map = {}
    text_store.add_embeddings(text_embeddings, text_ids)
    text_store.save("data/indices/text_index")
    
    if clip_embeddings:
        clip_store.vectors = None
        clip_store.id_map = {}
        clip_store.reverse_map = {}
        clip_store.add_embeddings(clip_embeddings, clip_ids)
        clip_store.save("data/indices/clip_index")
    
    print(f"Rebuilt indexes: {len(text_embeddings)} text, {len(clip_embeddings)} clip")
