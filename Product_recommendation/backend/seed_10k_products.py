"""
Seed script to generate 10,000 realistic products for PixKart
"""
import asyncio
import random
import uuid
from datetime import datetime, timedelta
from sqlalchemy import text
from app.database import engine, async_session_maker
from app.models.product import Product

# Product categories with subcategories and realistic data
CATEGORIES = {
    "Electronics": {
        "subcategories": ["Smartphones", "Laptops", "Tablets", "Headphones", "Smartwatches", "Cameras", "TVs", "Speakers", "Gaming Consoles", "Accessories"],
        "brands": ["Apple", "Samsung", "Sony", "LG", "Dell", "HP", "Lenovo", "Asus", "Acer", "Microsoft", "Google", "OnePlus", "Xiaomi", "Bose", "JBL"],
        "adjectives": ["Pro", "Ultra", "Max", "Plus", "Lite", "Mini", "Air", "Elite", "Premium", "Advanced"],
        "price_range": (5000, 200000),
        "images": [
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&h=400&fit=crop",
        ]
    },
    "Fashion": {
        "subcategories": ["T-Shirts", "Jeans", "Dresses", "Jackets", "Shoes", "Sneakers", "Formal Wear", "Activewear", "Accessories", "Bags"],
        "brands": ["Nike", "Adidas", "Zara", "H&M", "Levis", "Tommy Hilfiger", "Calvin Klein", "Puma", "Reebok", "Gap", "Uniqlo", "Forever 21"],
        "adjectives": ["Classic", "Slim Fit", "Relaxed", "Vintage", "Modern", "Casual", "Formal", "Sporty", "Trendy", "Elegant"],
        "price_range": (500, 15000),
        "images": [
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=400&h=400&fit=crop",
        ]
    },
    "Home & Living": {
        "subcategories": ["Furniture", "Decor", "Lighting", "Bedding", "Kitchen", "Storage", "Rugs", "Curtains", "Plants", "Art"],
        "brands": ["IKEA", "West Elm", "Pottery Barn", "Crate & Barrel", "Wayfair", "HomeGoods", "CB2", "Pier 1", "World Market", "Urban Outfitters"],
        "adjectives": ["Modern", "Rustic", "Minimalist", "Bohemian", "Scandinavian", "Industrial", "Farmhouse", "Contemporary", "Vintage", "Luxe"],
        "price_range": (1000, 50000),
        "images": [
            "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=400&fit=crop",
        ]
    },
    "Beauty": {
        "subcategories": ["Skincare", "Makeup", "Haircare", "Fragrance", "Nail Care", "Bath & Body", "Tools", "Sets", "Organic", "Men's Grooming"],
        "brands": ["MAC", "Maybelline", "L'Oreal", "Estee Lauder", "Clinique", "The Ordinary", "Fenty Beauty", "Charlotte Tilbury", "NARS", "Urban Decay", "Glossier"],
        "adjectives": ["Hydrating", "Matte", "Glowing", "Natural", "Long-lasting", "Volumizing", "Nourishing", "Brightening", "Anti-aging", "Organic"],
        "price_range": (200, 8000),
        "images": [
            "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=400&fit=crop",
        ]
    },
    "Sports & Outdoors": {
        "subcategories": ["Fitness Equipment", "Yoga", "Running", "Cycling", "Camping", "Swimming", "Team Sports", "Golf", "Tennis", "Hiking"],
        "brands": ["Nike", "Adidas", "Under Armour", "Puma", "Reebok", "The North Face", "Columbia", "Patagonia", "Decathlon", "Wilson"],
        "adjectives": ["Professional", "Training", "Competition", "All-Weather", "Lightweight", "Durable", "Performance", "Premium", "Essential", "Pro-Grade"],
        "price_range": (500, 25000),
        "images": [
            "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1544216717-3bbf52512659?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?w=400&h=400&fit=crop",
        ]
    },
    "Books": {
        "subcategories": ["Fiction", "Non-Fiction", "Self-Help", "Business", "Science", "Biography", "History", "Fantasy", "Romance", "Children"],
        "brands": ["Penguin", "HarperCollins", "Random House", "Simon & Schuster", "Macmillan", "Hachette", "Scholastic", "Oxford", "Cambridge"],
        "adjectives": ["Bestselling", "Award-Winning", "Classic", "New Release", "Limited Edition", "Hardcover", "Illustrated", "Signed", "Collector's", "Annotated"],
        "price_range": (200, 3000),
        "images": [
            "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&h=400&fit=crop",
        ]
    },
    "Toys & Games": {
        "subcategories": ["Board Games", "Puzzles", "Action Figures", "Dolls", "Building Sets", "Educational", "Outdoor Toys", "Remote Control", "Video Games", "Collectibles"],
        "brands": ["LEGO", "Hasbro", "Mattel", "Nintendo", "Fisher-Price", "Hot Wheels", "Nerf", "Barbie", "Funko", "Playmobil"],
        "adjectives": ["Interactive", "Educational", "Collectible", "Limited Edition", "Classic", "Award-Winning", "Jumbo", "Deluxe", "Ultimate", "Starter"],
        "price_range": (300, 10000),
        "images": [
            "https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1608889825103-eb5ed706fc64?w=400&h=400&fit=crop",
        ]
    },
    "Food & Beverages": {
        "subcategories": ["Snacks", "Beverages", "Organic", "International", "Coffee & Tea", "Chocolates", "Health Foods", "Spices", "Condiments", "Gourmet"],
        "brands": ["Nestle", "Cadbury", "Starbucks", "Twinings", "Kelloggs", "Lindt", "Ferrero", "Lavazza", "Godiva", "Blue Diamond"],
        "adjectives": ["Organic", "Artisan", "Premium", "Gourmet", "Natural", "Sugar-Free", "Vegan", "Gluten-Free", "Imported", "Fresh"],
        "price_range": (100, 5000),
        "images": [
            "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1498804103079-a6351b050096?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1506619216599-9d16d0903dfd?w=400&h=400&fit=crop",
        ]
    },
    "Jewelry": {
        "subcategories": ["Rings", "Necklaces", "Earrings", "Bracelets", "Watches", "Anklets", "Brooches", "Pendants", "Chains", "Sets"],
        "brands": ["Swarovski", "Pandora", "Tiffany & Co", "Cartier", "Michael Kors", "Kate Spade", "Fossil", "Daniel Wellington", "Chopard", "Bulgari"],
        "adjectives": ["Diamond", "Gold", "Silver", "Platinum", "Crystal", "Pearl", "Gemstone", "Handcrafted", "Vintage", "Designer"],
        "price_range": (500, 100000),
        "images": [
            "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=400&h=400&fit=crop",
        ]
    },
    "Pet Supplies": {
        "subcategories": ["Dog Food", "Cat Food", "Toys", "Beds", "Grooming", "Leashes", "Bowls", "Health", "Clothing", "Carriers"],
        "brands": ["Pedigree", "Whiskas", "Royal Canin", "Hill's", "Purina", "Kong", "Chewy", "PetSafe", "Nylabone", "Blue Buffalo"],
        "adjectives": ["Natural", "Organic", "Premium", "Durable", "Comfortable", "Washable", "Interactive", "Healthy", "Training", "Deluxe"],
        "price_range": (200, 8000),
        "images": [
            "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400&h=400&fit=crop",
        ]
    }
}

# Feature templates for different categories
FEATURE_TEMPLATES = {
    "Electronics": ["Display: {size} inch", "Battery: {battery}mAh", "Storage: {storage}GB", "RAM: {ram}GB", "Connectivity: {conn}"],
    "Fashion": ["Material: {material}", "Fit: {fit}", "Care: {care}", "Season: {season}", "Style: {style}"],
    "Home & Living": ["Material: {material}", "Dimensions: {dim}", "Weight: {weight}kg", "Assembly: {assembly}", "Warranty: {warranty} years"],
    "Beauty": ["Volume: {vol}ml", "For: {skin_type}", "Benefits: {benefits}", "Ingredients: {ingredients}", "Duration: {duration}"],
    "default": ["Quality: Premium", "Warranty: 1 year", "Returns: 30 days", "Shipping: Free"]
}

def generate_product_name(category, data):
    """Generate a realistic product name"""
    brand = random.choice(data["brands"])
    adj = random.choice(data["adjectives"])
    sub = random.choice(data["subcategories"])
    
    templates = [
        f"{brand} {adj} {sub}",
        f"{brand} {sub} {adj}",
        f"{adj} {sub} by {brand}",
        f"{brand} {sub} - {adj} Edition",
        f"{brand} {adj} Series {sub}",
    ]
    return random.choice(templates)

def generate_description(name, category, subcategory):
    """Generate a realistic product description"""
    intros = [
        f"Discover the amazing {name}.",
        f"Introducing the all-new {name}.",
        f"Experience excellence with {name}.",
        f"Elevate your lifestyle with {name}.",
        f"The perfect {subcategory.lower()} for your needs.",
    ]
    
    features = [
        "Premium quality materials ensure long-lasting durability.",
        "Designed with attention to every detail.",
        "Perfect blend of style and functionality.",
        "Trusted by thousands of satisfied customers.",
        "Exceptional performance that exceeds expectations.",
        "Innovative design meets practical functionality.",
        "Crafted for those who appreciate quality.",
    ]
    
    ctas = [
        "Order now and transform your experience!",
        "Add to cart and enjoy fast delivery!",
        "Don't miss out on this amazing product!",
        "Limited stock available - buy now!",
        "Experience the difference today!",
    ]
    
    return f"{random.choice(intros)} {random.choice(features)} {random.choice(features)} {random.choice(ctas)}"

def generate_features(category):
    """Generate realistic features based on category"""
    features = {}
    
    if category == "Electronics":
        features = {
            "Display": f"{random.choice([5.5, 6.1, 6.5, 6.7, 10.2, 13, 15.6, 27, 55])} inch",
            "Battery": f"{random.choice([3000, 4000, 4500, 5000, 6000])}mAh",
            "Storage": f"{random.choice([64, 128, 256, 512, 1000])}GB",
            "Processor": random.choice(["Latest Gen", "High Performance", "Energy Efficient"]),
            "Warranty": f"{random.choice([1, 2, 3])} years"
        }
    elif category == "Fashion":
        features = {
            "Material": random.choice(["100% Cotton", "Polyester Blend", "Leather", "Denim", "Silk", "Wool"]),
            "Fit": random.choice(["Slim", "Regular", "Relaxed", "Oversized", "Tailored"]),
            "Care": random.choice(["Machine Wash", "Dry Clean Only", "Hand Wash"]),
            "Season": random.choice(["All Season", "Summer", "Winter", "Spring/Fall"])
        }
    elif category == "Beauty":
        features = {
            "Volume": f"{random.choice([30, 50, 100, 150, 200])}ml",
            "Skin Type": random.choice(["All Skin Types", "Oily", "Dry", "Sensitive", "Combination"]),
            "Benefits": random.choice(["Hydrating", "Anti-aging", "Brightening", "Nourishing"]),
            "Cruelty Free": random.choice(["Yes", "Yes"]),
        }
    else:
        features = {
            "Quality": "Premium",
            "Warranty": f"{random.choice([1, 2])} year(s)",
            "Returns": "30 days",
            "Shipping": "Free"
        }
    
    return features

async def seed_products(num_products=10000):
    """Generate and insert products into database"""
    print(f"🚀 Starting to generate {num_products} products...")
    
    async with async_session_maker() as session:
        # Clear existing products
        await session.execute(text("DELETE FROM products"))
        await session.commit()
        print("✅ Cleared existing products")
        
        products = []
        categories = list(CATEGORIES.keys())
        
        for i in range(num_products):
            # Select random category
            category = random.choice(categories)
            cat_data = CATEGORIES[category]
            subcategory = random.choice(cat_data["subcategories"])
            
            # Generate product data
            title = generate_product_name(category, cat_data)
            description = generate_description(title, category, subcategory)
            brand = random.choice(cat_data["brands"])
            
            # Price with some variation
            min_price, max_price = cat_data["price_range"]
            price = round(random.uniform(min_price, max_price), 2)
            
            # Original price (30% chance of having discount)
            original_price = None
            if random.random() < 0.3:
                markup = random.uniform(1.1, 1.5)  # 10-50% markup for original
                original_price = round(price * markup, 2)
            
            # Image
            image_url = random.choice(cat_data["images"])
            
            # Rating
            rating = round(random.uniform(3.5, 5.0), 1)
            rating_count = random.randint(10, 5000)
            
            # Stock
            stock_quantity = random.randint(0, 500)
            in_stock = "true" if stock_quantity > 0 else "false"
            
            # Tags
            tags = [category.lower(), subcategory.lower()]
            tags.extend(random.sample(cat_data["adjectives"], min(3, len(cat_data["adjectives"]))))
            
            # Trending score
            trending_score = round(random.uniform(0, 100), 2) if random.random() < 0.1 else 0
            
            # View/purchase/click counts
            view_count = random.randint(100, 50000)
            purchase_count = random.randint(10, 5000)
            click_count = random.randint(50, 20000)
            
            # Create product with correct model fields
            product = Product(
                id=str(uuid.uuid4()),
                title=title,
                description=description,
                brand=brand,
                price=price,
                original_price=original_price,
                currency="INR",
                category=category,
                subcategory=subcategory,
                tags=tags,
                image_url=image_url,
                rating=rating,
                rating_count=rating_count,
                trending_score=trending_score,
                in_stock=in_stock,
                stock_quantity=stock_quantity,
                view_count=view_count,
                purchase_count=purchase_count,
                click_count=click_count,
                created_at=datetime.utcnow() - timedelta(days=random.randint(0, 365)),
            )
            
            products.append(product)
            
            # Batch insert every 1000 products
            if len(products) >= 1000:
                session.add_all(products)
                await session.commit()
                print(f"✅ Inserted {i + 1} products...")
                products = []
        
        # Insert remaining products
        if products:
            session.add_all(products)
            await session.commit()
            print(f"✅ Inserted final batch. Total: {num_products} products")
        
        print("🎉 Product seeding complete!")

if __name__ == "__main__":
    asyncio.run(seed_products(10000))

