"""
ShopSense AI - Seed Data Generator
Generates synthetic product data for demonstration.
"""
import asyncio
import random
from datetime import datetime, timedelta, timezone
from uuid import uuid4
import bcrypt

from app.database import async_session_maker, init_db
from app.models.product import Product
from app.models.user import User
from app.services.embedding_service import get_embedding_service


def hash_password(password: str) -> str:
    """Hash a password using bcrypt."""
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


# Product templates by category
PRODUCTS = {
    "Electronics": {
        "Headphones": [
            ("Sony WH-1000XM5 Wireless Headphones", "Industry-leading noise cancellation with exceptional sound quality", "Sony", 29990, 34990),
            ("Apple AirPods Pro 2nd Gen", "Active Noise Cancellation, Transparency mode, Personalized Spatial Audio", "Apple", 24900, 26900),
            ("JBL Tune 760NC", "Wireless Over-Ear Noise Cancelling Headphones", "JBL", 4999, 7999),
            ("boAt Rockerz 550", "Over-Ear Wireless Headphone with Upto 20 Hours Playback", "boAt", 1799, 2999),
            ("Sennheiser HD 450BT", "Wireless Bluetooth Headphone with Active Noise Cancellation", "Sennheiser", 12990, 14990),
            ("Bose QuietComfort 45", "Wireless Bluetooth Noise Cancelling Headphones", "Bose", 27900, 32900),
        ],
        "Smartphones": [
            ("iPhone 15 Pro Max", "6.7-inch Super Retina XDR, A17 Pro chip, 5x Telephoto camera", "Apple", 159900, 169900),
            ("Samsung Galaxy S24 Ultra", "6.8-inch Dynamic AMOLED 2X, 200MP Camera, S Pen included", "Samsung", 134999, 149999),
            ("OnePlus 12", "6.82-inch LTPO AMOLED, Snapdragon 8 Gen 3, 50MP Triple Camera", "OnePlus", 64999, 69999),
            ("Google Pixel 8 Pro", "6.7-inch LTPO OLED, Tensor G3, Advanced AI photography", "Google", 106999, 119999),
            ("Nothing Phone 2", "6.7-inch LTPO OLED, Glyph Interface, Snapdragon 8+ Gen 1", "Nothing", 44999, 49999),
            ("Realme GT 5 Pro", "6.78-inch AMOLED, Snapdragon 8 Gen 3, 50MP Sony IMX890", "Realme", 35999, 39999),
        ],
        "Laptops": [
            ("MacBook Pro 14-inch M3 Pro", "Apple M3 Pro chip, 18GB RAM, 512GB SSD, Liquid Retina XDR", "Apple", 199900, 219900),
            ("Dell XPS 15", "15.6-inch OLED 3.5K, Intel Core i7, 16GB RAM, NVIDIA RTX 4050", "Dell", 159990, 179990),
            ("ASUS ROG Zephyrus G14", "14-inch QHD 165Hz, AMD Ryzen 9, RTX 4060, 16GB RAM", "ASUS", 139990, 149990),
            ("HP Spectre x360", "13.5-inch OLED, Intel Core Ultra 7, 16GB RAM, 2-in-1 Convertible", "HP", 149999, 169999),
            ("Lenovo ThinkPad X1 Carbon", "14-inch WUXGA, Intel Core i7-1365U, 16GB RAM, Business Ultrabook", "Lenovo", 145000, 165000),
            ("Acer Nitro 5", "15.6-inch FHD 144Hz, Intel i5-12500H, RTX 3050, Gaming Laptop", "Acer", 62990, 74990),
        ],
        "Tablets": [
            ("iPad Pro 12.9-inch M2", "Liquid Retina XDR, M2 chip, 256GB, Face ID", "Apple", 112900, 124900),
            ("Samsung Galaxy Tab S9 Ultra", "14.6-inch Dynamic AMOLED 2X, Snapdragon 8 Gen 2, S Pen", "Samsung", 108999, 124999),
            ("OnePlus Pad", "11.61-inch LCD, MediaTek Dimensity 9000, 8GB RAM", "OnePlus", 32999, 37999),
        ],
        "Smartwatches": [
            ("Apple Watch Series 9", "41mm, GPS, Always-On Retina display, S9 SiP chip", "Apple", 41900, 45900),
            ("Samsung Galaxy Watch 6 Classic", "47mm, Rotating Bezel, BioActive Sensor, Sapphire Crystal", "Samsung", 38999, 43999),
            ("Garmin Fenix 7X", "51mm, Solar Charging, Multi-sport GPS, Topo Maps", "Garmin", 89990, 99990),
        ],
    },
    "Fashion": {
        "Men's Clothing": [
            ("Levi's 511 Slim Fit Jeans", "Classic slim fit jeans with stretch comfort", "Levi's", 2799, 3999),
            ("Allen Solly Formal Shirt", "Premium cotton formal shirt, regular fit", "Allen Solly", 1499, 2299),
            ("US Polo Assn Polo T-Shirt", "Classic cotton polo with embroidered logo", "US Polo", 1199, 1799),
            ("Peter England Blazer", "Single-breasted formal blazer, slim fit", "Peter England", 4999, 6999),
            ("Van Heusen Chinos", "Slim fit cotton chinos, multiple colors", "Van Heusen", 1799, 2499),
        ],
        "Women's Clothing": [
            ("Zara Floral Maxi Dress", "Flowing maxi dress with floral print", "Zara", 3990, 5990),
            ("H&M Basic T-Shirt", "Soft cotton essential t-shirt", "H&M", 599, 899),
            ("Forever 21 Denim Jacket", "Classic cropped denim jacket", "Forever 21", 2499, 3499),
            ("Mango Pleated Skirt", "Elegant pleated midi skirt", "Mango", 2990, 3990),
            ("FabIndia Kurta Set", "Handcrafted cotton kurta with palazzo", "FabIndia", 2499, 3499),
        ],
        "Footwear": [
            ("Nike Air Max 270", "Lifestyle running shoes with Air cushioning", "Nike", 12995, 15995),
            ("Adidas Ultraboost 22", "Premium running shoes with Boost midsole", "Adidas", 16999, 19999),
            ("Puma RS-X", "Retro-inspired chunky sneakers", "Puma", 8999, 10999),
            ("Clarks Desert Boot", "Iconic suede ankle boot", "Clarks", 7999, 9999),
            ("Crocs Classic Clog", "Comfortable lightweight clog", "Crocs", 2999, 3999),
            ("Red Tape Formal Shoes", "Genuine leather oxford shoes", "Red Tape", 2499, 3499),
        ],
        "Accessories": [
            ("Ray-Ban Aviator Classic", "Iconic aviator sunglasses with polarized lenses", "Ray-Ban", 9990, 12990),
            ("Fossil Gen 6 Hybrid", "Smart hybrid watch with classic design", "Fossil", 14995, 17995),
            ("Tommy Hilfiger Leather Belt", "Premium leather belt with signature buckle", "Tommy Hilfiger", 2999, 4499),
            ("Michael Kors Tote Bag", "Large leather tote with zip closure", "Michael Kors", 15999, 19999),
        ],
    },
    "Home & Living": {
        "Furniture": [
            ("IKEA MALM Bed Frame", "Queen size bed frame with storage drawers", "IKEA", 19990, 24990),
            ("Nilkamal Ergonomic Office Chair", "High-back mesh chair with lumbar support", "Nilkamal", 8999, 12999),
            ("Urban Ladder Malabar Sofa", "3-seater fabric sofa, contemporary design", "Urban Ladder", 32999, 42999),
            ("Wakefit Orthopaedic Mattress", "Memory foam mattress, medium firm", "Wakefit", 12999, 18999),
        ],
        "Kitchen": [
            ("Instant Pot Duo 7-in-1", "Electric pressure cooker, 6 quart capacity", "Instant Pot", 8999, 11999),
            ("Philips Air Fryer HD9252", "Rapid Air Technology, 4.1L capacity", "Philips", 7999, 9999),
            ("Prestige Induction Cooktop", "2000W induction with auto voltage control", "Prestige", 2499, 3299),
            ("Borosil Glass Containers Set", "Microwave safe food storage, 5-piece set", "Borosil", 1299, 1799),
        ],
        "Decor": [
            ("Archie's Photo Frame Set", "Set of 6 wooden photo frames", "Archies", 999, 1499),
            ("Solimo Scented Candles", "Premium aromatherapy candles, set of 3", "Solimo", 599, 899),
            ("Pure Home Living Cushion Covers", "Cotton cushion covers, set of 5", "Pure Home", 799, 1199),
        ],
    },
    "Gaming": {
        "Consoles": [
            ("PlayStation 5 Console", "825GB SSD, 4K gaming, DualSense wireless controller", "Sony", 49990, 54990),
            ("Xbox Series X", "1TB SSD, 4K gaming at 120fps, Xbox Game Pass compatible", "Microsoft", 49990, 54990),
            ("Nintendo Switch OLED", "7-inch OLED screen, 64GB storage, Joy-Con controllers", "Nintendo", 34999, 39999),
        ],
        "Gaming Accessories": [
            ("Razer DeathAdder V3 Pro", "Gaming mouse, 30K DPI optical sensor", "Razer", 12999, 15999),
            ("Logitech G Pro X Keyboard", "Mechanical gaming keyboard, GX Blue switches", "Logitech", 11995, 14995),
            ("HyperX Cloud III", "Gaming headset, 53mm drivers, memory foam ear cushions", "HyperX", 8999, 10999),
            ("SteelSeries QCK Heavy", "XL gaming mouse pad, micro-woven cloth surface", "SteelSeries", 2499, 3499),
        ],
        "Gaming Chairs": [
            ("Secretlab Titan Evo 2022", "Premium gaming chair, cold-cure foam, magnetic armrests", "Secretlab", 39999, 49999),
            ("Green Soul Monster Ultimate", "Premium gaming chair with 4D armrests", "Green Soul", 19999, 24999),
        ],
    },
    "Beauty": {
        "Skincare": [
            ("The Ordinary Niacinamide 10%", "Serum for blemishes and congestion", "The Ordinary", 699, 899),
            ("Neutrogena Hydro Boost", "Water gel moisturizer for dry skin", "Neutrogena", 899, 1199),
            ("CeraVe Foaming Cleanser", "Gentle foaming face wash for oily skin", "CeraVe", 749, 999),
            ("Minimalist Vitamin C Serum", "10% Vitamin C face serum for glowing skin", "Minimalist", 549, 699),
        ],
        "Makeup": [
            ("MAC Ruby Woo Lipstick", "Iconic matte red lipstick", "MAC", 1750, 2100),
            ("Maybelline Fit Me Foundation", "Dewy + Smooth foundation, SPF 18", "Maybelline", 399, 549),
            ("Lakme Eyeconic Kajal", "Waterproof kajal, 24-hour stay", "Lakme", 250, 350),
            ("NYX Butter Gloss", "Non-sticky lip gloss with buttery texture", "NYX", 599, 799),
        ],
        "Fragrances": [
            ("Dior Sauvage EDT", "Fresh and bold men's fragrance, 100ml", "Dior", 8900, 10500),
            ("Chanel No. 5 EDP", "Iconic floral aldehyde women's perfume, 50ml", "Chanel", 11500, 13500),
            ("Wild Stone Edge Perfume", "Long-lasting men's perfume, 100ml", "Wild Stone", 549, 699),
        ],
    },
    "Sports & Fitness": {
        "Gym Equipment": [
            ("PowerMax Fitness Treadmill", "4HP motor, 25 programs, HD touchscreen", "PowerMax", 49999, 64999),
            ("Decathlon Hex Dumbbells 10kg", "Rubber coated hex dumbbells, pair", "Decathlon", 1999, 2499),
            ("Boldfit Resistance Bands Set", "5 resistance levels, door anchor included", "Boldfit", 499, 699),
            ("Yoga Mat Premium 6mm", "Non-slip TPE yoga mat with carrying strap", "Boldfit", 799, 999),
        ],
        "Sports Gear": [
            ("Yonex Voltric Z-Force II", "Professional badminton racket, 4U G5", "Yonex", 15999, 19999),
            ("Nivia Storm Football", "Match quality football, size 5", "Nivia", 799, 999),
            ("SG Cricket Kit Full", "Complete cricket kit with bat, pads, gloves", "SG", 8999, 12999),
            ("Speedo Silicone Swim Cap", "Durable silicone swimming cap", "Speedo", 599, 799),
        ],
        "Wearables": [
            ("Fitbit Charge 5", "Advanced fitness tracker with GPS and stress management", "Fitbit", 14999, 17999),
            ("Noise Colorfit Pro 4", "1.72 AMOLED display, SpO2 monitoring", "Noise", 2999, 4499),
            ("Xiaomi Smart Band 8", "1.62 AMOLED, 16-day battery, 150+ workout modes", "Xiaomi", 2999, 3499),
        ],
    },
}

# Image URLs (placeholder - using picsum for variety)
def get_image_url(category: str, idx: int) -> str:
    # Using different seeds for varied images
    return f"https://picsum.photos/seed/{category.lower().replace(' ', '')}{idx}/400/400"


async def seed_products():
    """Generate and insert product data."""
    print("🌱 Starting product seeding...")
    
    embedding_service = get_embedding_service()
    
    async with async_session_maker() as session:
        products_created = 0
        
        for category, subcategories in PRODUCTS.items():
            for subcategory, items in subcategories.items():
                for idx, (title, description, brand, price, original_price) in enumerate(items):
                    # Generate embedding
                    embedding = embedding_service.get_product_embedding(
                        title=title,
                        description=description,
                        category=category,
                        brand=brand
                    )
                    
                    # Random metrics
                    rating = round(random.uniform(3.5, 5.0), 1)
                    rating_count = random.randint(50, 5000)
                    view_count = random.randint(100, 10000)
                    purchase_count = random.randint(10, 500)
                    trending_score = random.uniform(0, 1)
                    
                    product = Product(
                        id=str(uuid4()),
                        title=title,
                        description=description,
                        brand=brand,
                        price=price,
                        original_price=original_price if random.random() > 0.3 else None,
                        currency="INR",
                        category=category,
                        subcategory=subcategory,
                        tags=[category.lower(), subcategory.lower(), brand.lower()],
                        image_url=get_image_url(subcategory, idx),
                        embedding=embedding,
                        rating=rating,
                        rating_count=rating_count,
                        view_count=view_count,
                        purchase_count=purchase_count,
                        trending_score=trending_score,
                        in_stock="true" if random.random() > 0.1 else "false",
                        created_at=datetime.utcnow() - timedelta(days=random.randint(1, 90))
                    )
                    
                    session.add(product)
                    products_created += 1
        
        # Create demo users
        demo_user = User(
            id=str(uuid4()),
            email="demo@shopsense.ai",
            password_hash=hash_password("demo123"),
            full_name="Demo User",
            budget_min=1000,
            budget_max=50000,
            preferred_categories=["Electronics", "Fashion"],
            is_admin="false"
        )
        session.add(demo_user)
        
        admin_user = User(
            id=str(uuid4()),
            email="admin@shopsense.ai",
            password_hash=hash_password("admin123"),
            full_name="Admin User",
            budget_min=0,
            budget_max=1000000,
            preferred_categories=[],
            is_admin="true"
        )
        session.add(admin_user)
        
        await session.commit()
        
        print(f"✅ Created {products_created} products")
        print("✅ Created demo user: demo@shopsense.ai / demo123")
        print("✅ Created admin user: admin@shopsense.ai / admin123")


async def main():
    await init_db()
    await seed_products()
    print("🎉 Seeding complete!")


if __name__ == "__main__":
    asyncio.run(main())
