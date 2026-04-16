# Product Catalog Generator

Large-scale product catalog generator for e-commerce AI recommendations.

## Quick Start

```bash
# Navigate to backend
cd backend

# Generate 10,000 products and seed database
python -m catalog.db_seeder --count 10000

# Generate embeddings for AI search
python -m catalog.embedding_generator --database
```

## Features

- **8 Categories**: Electronics, Fashion (Men/Women), Footwear, Home & Kitchen, Beauty, Gaming, Books
- **Realistic Data**: Real brand names, proper pricing (₹), relevant descriptions
- **AI-Ready**: Generates embeddings for semantic search
- **Scalable**: Generate 5K to 50K+ products

## Files

| File | Description |
|------|-------------|
| `product_templates.py` | Brands, categories, description templates |
| `generator.py` | Main product generation logic |
| `db_seeder.py` | Database insertion script |
| `embedding_generator.py` | SentenceTransformer embeddings |
| `schema.sql` | MySQL/SQLite table schema |

## Category Distribution (10K products)

| Category | Products | Brands |
|----------|----------|--------|
| Electronics | 1,500 | 18 |
| Fashion - Men | 1,200 | 13 |
| Fashion - Women | 1,300 | 13 |
| Footwear | 1,000 | 14 |
| Home & Kitchen | 1,000 | 13 |
| Beauty & Care | 900 | 14 |
| Gaming | 800 | 11 |
| Books | 800 | 10 |

## Product Schema

```json
{
  "id": "uuid",
  "title": "Samsung Galaxy Ultra Pro 2024",
  "description": "Experience cutting-edge technology...",
  "brand": "Samsung",
  "price": 79999,
  "original_price": 99999,
  "category": "Electronics",
  "subcategory": "Smartphones",
  "tags": ["tech", "5g", "premium"],
  "rating": 4.5,
  "rating_count": 2340,
  "image_url": "https://...",
  "embedding": [0.1, -0.2, ...]
}
```

## Integration

### FastAPI Endpoint
Products are already integrated with your existing FastAPI routes.

### React Frontend
Products load automatically via the existing API calls.

### AI Recommendations
Embeddings enable:
- Semantic product search
- "Similar products" recommendations
- Personalized suggestions based on browsing history
