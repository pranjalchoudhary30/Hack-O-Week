-- ============================================
-- Product Catalog SQL Schema
-- Supports SQLite, MySQL, and PostgreSQL
-- ============================================

-- Products Table
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(36) PRIMARY KEY,
    
    -- Basic Info
    title VARCHAR(500) NOT NULL,
    description TEXT,
    brand VARCHAR(255),
    
    -- Pricing
    price DECIMAL(12,2) NOT NULL,
    original_price DECIMAL(12,2),
    currency VARCHAR(10) DEFAULT 'INR',
    
    -- Categorization
    category VARCHAR(255) NOT NULL,
    subcategory VARCHAR(255),
    tags JSON,  -- ["tag1", "tag2", "tag3"]
    
    -- Media
    image_url VARCHAR(1000),
    additional_images JSON,  -- ["url1", "url2"]
    
    -- AI Embeddings (384-dim for MiniLM, 512-dim for CLIP)
    embedding JSON,  -- Text embedding for search
    clip_embedding JSON,  -- Image embedding for visual search
    
    -- Metrics
    view_count INT DEFAULT 0,
    purchase_count INT DEFAULT 0,
    click_count INT DEFAULT 0,
    rating DECIMAL(2,1) DEFAULT 0,
    rating_count INT DEFAULT 0,
    trending_score DECIMAL(5,2) DEFAULT 0,
    
    -- Stock
    in_stock VARCHAR(10) DEFAULT 'true',
    stock_quantity INT DEFAULT 100,
    
    -- Timestamps
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_category (category),
    INDEX idx_subcategory (subcategory),
    INDEX idx_brand (brand),
    INDEX idx_price (price),
    INDEX idx_rating (rating),
    INDEX idx_trending (trending_score),
    FULLTEXT INDEX idx_title_desc (title, description)
);

-- Categories Table (for taxonomy)
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    parent_id VARCHAR(36),
    description TEXT,
    image_url VARCHAR(1000),
    product_count INT DEFAULT 0,
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (parent_id) REFERENCES categories(id)
);

-- Brands Table
CREATE TABLE IF NOT EXISTS brands (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    logo_url VARCHAR(1000),
    description TEXT,
    category VARCHAR(255),
    product_count INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- User Interactions (for recommendation training)
CREATE TABLE IF NOT EXISTS interactions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    product_id VARCHAR(36) NOT NULL,
    interaction_type VARCHAR(50) NOT NULL,  -- view, click, cart, purchase, wishlist
    context JSON,  -- {"source": "search", "query": "..."}
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (product_id) REFERENCES products(id),
    INDEX idx_user (user_id),
    INDEX idx_product (product_id),
    INDEX idx_type (interaction_type),
    INDEX idx_created (created_at)
);

-- ============================================
-- MySQL-specific optimizations
-- ============================================

-- For MySQL, use InnoDB and proper charset
-- ALTER TABLE products ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- ALTER TABLE categories ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- ALTER TABLE brands ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ============================================
-- Sample Queries
-- ============================================

-- Get trending products
-- SELECT * FROM products WHERE trending_score > 0 ORDER BY trending_score DESC LIMIT 20;

-- Get products by category with pagination
-- SELECT * FROM products WHERE category = 'Electronics' ORDER BY rating DESC LIMIT 20 OFFSET 0;

-- Full-text search
-- SELECT * FROM products WHERE MATCH(title, description) AGAINST('wireless headphones' IN NATURAL LANGUAGE MODE);

-- Get category stats
-- SELECT category, COUNT(*) as count, AVG(price) as avg_price, AVG(rating) as avg_rating
-- FROM products GROUP BY category;
