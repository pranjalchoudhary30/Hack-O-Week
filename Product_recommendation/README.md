# PixKart — Personal Shopping Brain

<div align="center">
  <img src="https://img.shields.io/badge/React-18.2.0-61dafb?logo=react" alt="React" />
  <img src="https://img.shields.io/badge/FastAPI-0.110.0-009688?logo=fastapi" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Python-3.11+-3776AB?logo=python" alt="Python" />
  <img src="https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?logo=tailwindcss" alt="Tailwind" />
  <img src="https://img.shields.io/badge/GSAP-3.14-88CE02?logo=greensock" alt="GSAP" />
</div>

## 🚀 Overview

PixKart is a production-ready AI-powered product recommendation platform with a retro pixel-styled branding that delivers personalized shopping experiences through:

- **🎯 Personalized Feed** - Real-time recommendations based on user behavior and preferences
- **💬 Conversational Assistant** - Natural language product search with AI-powered intent parsing
- **📸 Visual Search** - Find products using images (CLIP embeddings)
- **💰 Budget-Aware Recommendations** - Price-conscious suggestions with interactive budget slider
- **📈 Trend Awareness** - Real-time trending products and seasonal boosts
- **🧠 Explainable AI** - Transparent recommendation reasons for every suggestion

## 🏗️ Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   React + Vite  │────▶│    FastAPI      │────▶│   PostgreSQL    │
│   Frontend      │     │    Backend      │     │   Database      │
└─────────────────┘     └────────┬────────┘     └─────────────────┘
                                 │
                    ┌────────────┼────────────┐
                    ▼            ▼            ▼
            ┌───────────┐ ┌───────────┐ ┌───────────┐
            │   FAISS   │ │   Redis   │ │   ML      │
            │  Vectors  │ │   Cache   │ │  Models   │
            └───────────┘ └───────────┘ └───────────┘
```

## 📦 Tech Stack

### Frontend
- **React 18** with Vite for blazing-fast development
- **Tailwind CSS** with custom design system (glassmorphism, gradients)
- **Zustand** for state management
- **React Query** for server state and caching
- **Framer Motion** for smooth animations
- **Recharts** for admin dashboard visualizations

### Backend
- **FastAPI** (Python) for high-performance async APIs
- **SQLAlchemy** with async PostgreSQL support
- **Redis** for session management and caching
- **JWT Authentication** with secure token handling

### Machine Learning
- **Sentence Transformers** for text embeddings
- **CLIP** for image embeddings and visual search
- **FAISS** for fast vector similarity search
- **Hybrid Recommender** combining:
  - Collaborative Filtering (item-based)
  - Content-Based Filtering
  - Trending Signals
  - Contextual Re-ranking

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 14+
- Redis (optional, for production)

### Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment
cp .env.example .env
# Edit .env with your database credentials

# Run migrations (creates tables)
python -c "from app.database import init_db; import asyncio; asyncio.run(init_db())"

# Seed demo data
python seed_data.py

# Start server
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Access the app at `http://localhost:5173`

## 📁 Project Structure

```
Product_recommendation/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI application
│   │   ├── config.py            # Configuration management
│   │   ├── database.py          # Database connections
│   │   ├── models/              # SQLAlchemy models
│   │   │   ├── user.py
│   │   │   ├── product.py
│   │   │   └── interaction.py
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── routers/             # API endpoints
│   │   │   ├── auth.py          # Authentication
│   │   │   ├── products.py      # Product CRUD
│   │   │   ├── recommendations.py
│   │   │   ├── chat.py          # AI assistant
│   │   │   └── admin.py         # Dashboard metrics
│   │   ├── services/            # Business logic
│   │   │   ├── embedding_service.py
│   │   │   ├── vector_store.py
│   │   │   ├── recommendation_engine.py
│   │   │   ├── chat_service.py
│   │   │   └── trending_service.py
│   │   └── ml/                  # ML algorithms
│   │       ├── embeddings.py
│   │       ├── collaborative.py
│   │       ├── content_based.py
│   │       └── hybrid.py
│   ├── requirements.txt
│   ├── seed_data.py
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   ├── AuthModal.jsx
│   │   │   ├── BudgetSlider.jsx
│   │   │   └── ChatInterface.jsx
│   │   ├── pages/               # Route pages
│   │   │   ├── HomePage.jsx
│   │   │   ├── ProductPage.jsx
│   │   │   ├── ChatPage.jsx
│   │   │   ├── VisualSearchPage.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── stores/              # Zustand state
│   │   │   ├── authStore.js
│   │   │   ├── productStore.js
│   │   │   ├── chatStore.js
│   │   │   └── themeStore.js
│   │   ├── services/
│   │   │   └── api.js           # API client
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css            # Tailwind + custom styles
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /auth/register` - Create new account
- `POST /auth/login` - Obtain JWT token
- `GET /auth/me` - Get current user profile

### Products
- `GET /products` - List products with filters
- `GET /products/{id}` - Get product details
- `GET /products/{id}/similar` - Get similar products
- `GET /products/categories` - List categories

### Recommendations
- `GET /recommend` - Get personalized recommendations
- `GET /for-you` - Get mixed feed (personalized + trending)
- `GET /trending` - Get trending products
- `POST /track-event` - Track user interactions

### Chat
- `POST /chat` - Send message to AI assistant
- `POST /chat/visual-search` - Search by image
- `GET /chat/suggestions` - Get query suggestions

### Admin
- `GET /admin/metrics` - Dashboard metrics
- `GET /admin/stats/realtime` - Real-time activity
- `GET /admin/recommendations/explain/{id}` - Explain recommendation

## 🧪 Demo Credentials

| Role  | Email                | Password |
|-------|----------------------|----------|
| User  | demo@pixkart.ai    | demo123  |
| Admin | admin@pixkart.ai   | admin123 |

## 🎨 Features Showcase

### Home Page
- Personalized "For You" section (authenticated users)
- Trending products carousel
- Category and budget filters
- Responsive product grid

### Product Page
- High-resolution images
- Detailed specifications
- Add to cart functionality
- Similar products section

### Chat Assistant
- Natural language understanding
- Product recommendations inline
- Conversation history
- Quick suggestion chips

### Visual Search
- Drag & drop image upload
- CLIP-powered similarity
- Instant results grid

### Admin Dashboard
- Real-time activity metrics
- CTR & conversion tracking
- Category performance charts
- A/B testing panel

## 🚢 Deployment

### Frontend (Vercel)
```bash
cd frontend
vercel deploy --prod
```

### Backend (Railway/Render)
1. Connect GitHub repository
2. Set environment variables from `.env.example`
3. Deploy with auto-scaling

## 📝 Environment Variables

```env
# Database
DATABASE_URL=postgresql+asyncpg://user:pass@host:5432/shopsense

# Redis (optional)
REDIS_URL=redis://default:pass@host:6379

# JWT
JWT_SECRET=your-secret-key-here
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24

# OpenAI (optional, for enhanced chat)
OPENAI_API_KEY=sk-...
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <p>Built with ❤️ by the PixKart team</p>
  <p>
    <a href="#-quick-start">Quick Start</a> •
    <a href="#-api-endpoints">API Docs</a> •
    <a href="#-deployment">Deploy</a>
  </p>
</div>
