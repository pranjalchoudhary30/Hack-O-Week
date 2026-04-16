"""
Product Data Templates - Realistic brands, models, and descriptions for each category
"""

CATEGORIES = {
    "Electronics": {
        "subcategories": ["Smartphones", "Laptops", "Tablets", "Headphones", "Smartwatches", 
                         "Cameras", "TVs", "Speakers", "Gaming Consoles", "Accessories"],
        "brands": ["Apple", "Samsung", "Sony", "LG", "Dell", "HP", "Lenovo", "Asus", "Acer", 
                   "Microsoft", "Google", "OnePlus", "Xiaomi", "Bose", "JBL", "Realme", "Oppo", "Vivo"],
        "models": {
            "Smartphones": ["Pro Max", "Ultra", "Plus", "Lite", "Neo", "Prime", "SE", "Mini", "Note", "Edge"],
            "Laptops": ["ProBook", "ThinkPad", "Inspiron", "Pavilion", "VivoBook", "ZenBook", "MacBook", "Surface"],
            "Headphones": ["WH-1000XM", "AirPods", "Buds", "FreeBuds", "Galaxy Buds", "QuietComfort"],
        },
        "features": ["5G", "OLED Display", "Fast Charging", "Wireless", "Bluetooth 5.0", "Noise Cancelling", 
                     "4K", "HDR10+", "Dolby Atmos", "120Hz Display", "AI Enhanced"],
        "price_range": (2999, 199999),
        "images": [
            "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=400&h=400&fit=crop",
        ]
    },
    "Fashion - Men": {
        "subcategories": ["T-Shirts", "Shirts", "Jeans", "Trousers", "Jackets", "Suits", 
                         "Ethnic Wear", "Activewear", "Innerwear", "Accessories"],
        "brands": ["Levis", "Tommy Hilfiger", "Calvin Klein", "Nike", "Adidas", "Puma", "U.S. Polo", 
                   "Allen Solly", "Van Heusen", "Peter England", "Raymond", "Louis Philippe", "Arrow"],
        "styles": ["Slim Fit", "Regular Fit", "Relaxed Fit", "Skinny", "Classic", "Modern", "Vintage"],
        "materials": ["Cotton", "Polyester", "Denim", "Linen", "Wool Blend", "Silk", "Rayon"],
        "colors": ["Black", "White", "Navy Blue", "Grey", "Olive", "Maroon", "Beige", "Charcoal"],
        "price_range": (399, 12999),
        "images": [
            "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400&h=400&fit=crop",
        ]
    },
    "Fashion - Women": {
        "subcategories": ["Dresses", "Tops", "Jeans", "Kurtis", "Sarees", "Ethnic Wear", 
                         "Western Wear", "Activewear", "Lingerie", "Accessories"],
        "brands": ["Zara", "H&M", "Forever 21", "Vero Moda", "Only", "W", "Biba", "FabIndia", 
                   "Global Desi", "Aurelia", "AND", "Allen Solly Women", "Marks & Spencer"],
        "styles": ["A-Line", "Bodycon", "Maxi", "Midi", "Mini", "Flared", "Straight", "Wrap"],
        "materials": ["Cotton", "Chiffon", "Georgette", "Silk", "Crepe", "Rayon", "Linen"],
        "colors": ["Black", "White", "Red", "Pink", "Blue", "Yellow", "Green", "Purple", "Floral"],
        "price_range": (499, 15999),
        "images": [
            "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop",
        ]
    },
    "Footwear": {
        "subcategories": ["Sneakers", "Running Shoes", "Formal Shoes", "Casual Shoes", "Sandals", 
                         "Boots", "Loafers", "Sports Shoes", "Heels", "Flats"],
        "brands": ["Nike", "Adidas", "Puma", "Reebok", "Skechers", "Woodland", "Red Tape", 
                   "Clarks", "Bata", "Metro", "Converse", "Vans", "New Balance", "Crocs"],
        "features": ["Breathable Mesh", "Memory Foam", "Anti-Slip", "Cushioned", "Lightweight", 
                     "Waterproof", "Arch Support", "EVA Sole"],
        "sizes": ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
        "price_range": (799, 14999),
        "images": [
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&h=400&fit=crop",
        ]
    },
    "Home & Kitchen": {
        "subcategories": ["Furniture", "Decor", "Kitchen Appliances", "Cookware", "Bedding", 
                         "Storage", "Lighting", "Bathroom", "Garden", "Cleaning"],
        "brands": ["Prestige", "Philips", "Bajaj", "Pigeon", "Havells", "Wipro", "Borosil", 
                   "Milton", "Cello", "Godrej Interio", "Urban Ladder", "Pepperfry", "IKEA"],
        "materials": ["Wood", "Steel", "Glass", "Ceramic", "Plastic", "Bamboo", "Fabric"],
        "features": ["Non-Stick", "Dishwasher Safe", "Energy Efficient", "Ergonomic", "Modular"],
        "price_range": (299, 49999),
        "images": [
            "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop",
        ]
    },
    "Beauty & Personal Care": {
        "subcategories": ["Skincare", "Makeup", "Haircare", "Fragrances", "Men's Grooming", 
                         "Bath & Body", "Oral Care", "Health Supplements"],
        "brands": ["Lakme", "Maybelline", "L'Oreal", "Nivea", "Dove", "Garnier", "The Body Shop", 
                   "Forest Essentials", "Mamaearth", "WOW", "Biotique", "Plum", "Beardo", "Ustraa"],
        "skin_types": ["All Skin Types", "Oily", "Dry", "Combination", "Sensitive"],
        "features": ["Paraben Free", "Sulfate Free", "Organic", "Vegan", "Cruelty Free", "SPF Protection"],
        "price_range": (149, 4999),
        "images": [
            "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=400&fit=crop",
        ]
    },
    "Gaming": {
        "subcategories": ["Gaming Consoles", "Gaming Laptops", "Controllers", "Gaming Headsets", 
                         "Gaming Keyboards", "Gaming Mouse", "Gaming Chairs", "VR Headsets"],
        "brands": ["Sony PlayStation", "Microsoft Xbox", "Nintendo", "Razer", "Logitech G", 
                   "SteelSeries", "HyperX", "Corsair", "ASUS ROG", "MSI", "Alienware"],
        "features": ["RGB Lighting", "Mechanical Switches", "7.1 Surround", "Wireless", 
                     "High DPI", "Programmable Buttons", "Ergonomic Design"],
        "price_range": (999, 149999),
        "images": [
            "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400&h=400&fit=crop",
        ]
    },
    "Books": {
        "subcategories": ["Fiction", "Non-Fiction", "Self-Help", "Business", "Technology", 
                         "Biography", "Children", "Academic", "Comics", "Religious"],
        "brands": ["Penguin", "HarperCollins", "Random House", "Scholastic", "Rupa Publications", 
                   "Jaico", "Westland", "Hachette", "Simon & Schuster", "Bloomsbury"],
        "genres": ["Thriller", "Romance", "Sci-Fi", "Fantasy", "Mystery", "Historical", "Contemporary"],
        "formats": ["Paperback", "Hardcover", "Kindle Edition", "Audiobook"],
        "price_range": (99, 2999),
        "images": [
            "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=400&fit=crop",
            "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=400&fit=crop",
        ]
    }
}

DESCRIPTION_TEMPLATES = {
    "Electronics": [
        "Experience cutting-edge technology with the {brand} {model}. Featuring {feature1} and {feature2}, this {subcategory} delivers exceptional performance for everyday use.",
        "The {brand} {model} combines sleek design with powerful features. Equipped with {feature1}, {feature2}, and {feature3} for an unmatched experience.",
        "Upgrade your tech game with the all-new {brand} {model}. Premium build quality meets {feature1} technology for seamless productivity and entertainment.",
    ],
    "Fashion - Men": [
        "{brand} {style} {subcategory} crafted from premium {material}. Perfect for {occasion} with a comfortable fit that complements your style.",
        "Elevate your wardrobe with this {color} {subcategory} from {brand}. Made from breathable {material} with attention to detail and quality stitching.",
        "Classic {brand} {subcategory} featuring {style} design. The {material} fabric ensures all-day comfort while maintaining a sharp, polished look.",
    ],
    "Fashion - Women": [
        "Stunning {brand} {style} {subcategory} in beautiful {color}. Made from luxurious {material} that drapes elegantly for any occasion.",
        "Express your style with this gorgeous {subcategory} from {brand}. The {style} silhouette in {color} {material} is perfect for making a statement.",
        "{brand} brings you this exquisite {color} {subcategory}. Featuring {style} design in premium {material} for unmatched comfort and elegance.",
    ],
    "Footwear": [
        "{brand} {subcategory} designed for ultimate comfort and style. Features {feature1} and {feature2} technology for all-day wear.",
        "Step into style with {brand} {subcategory}. Premium construction with {feature1}, {feature2} cushioning for superior comfort.",
        "The perfect blend of fashion and function - {brand} {subcategory} with {feature1} and durable construction for everyday adventures.",
    ],
    "Home & Kitchen": [
        "{brand} {subcategory} made from high-quality {material}. Features {feature1} design for modern homes. Easy to maintain and built to last.",
        "Transform your space with this stylish {subcategory} from {brand}. Premium {material} construction with {feature1} functionality.",
        "Quality meets design in this {brand} {subcategory}. Crafted from durable {material} with {feature1} features for everyday convenience.",
    ],
    "Beauty & Personal Care": [
        "{brand} {subcategory} suitable for {skin_type}. Enriched with natural ingredients, {feature1} and {feature2} for visible results.",
        "Discover radiant skin with {brand} {subcategory}. This {feature1} formula is perfect for {skin_type} and delivers {feature2} benefits.",
        "Pamper yourself with {brand}'s premium {subcategory}. {feature1}, {feature2}, and dermatologically tested for {skin_type}.",
    ],
    "Gaming": [
        "Dominate your gameplay with {brand} {subcategory}. Featuring {feature1}, {feature2}, and {feature3} for competitive edge.",
        "{brand} {subcategory} built for serious gamers. {feature1} technology combined with {feature2} for immersive gaming experience.",
        "Level up your gaming setup with {brand} {subcategory}. Professional-grade {feature1} and {feature2} for peak performance.",
    ],
    "Books": [
        "A captivating {genre} {subcategory} that will keep you hooked from start to finish. Published by {brand} in {format} edition.",
        "Bestselling {subcategory} in the {genre} category. This {format} from {brand} is a must-read for book lovers.",
        "Immerse yourself in this brilliant {genre} masterpiece. {brand} presents this {subcategory} in beautiful {format}.",
    ]
}

TAGS_BY_CATEGORY = {
    "Electronics": ["tech", "gadget", "smart", "wireless", "premium", "latest", "innovative", "powerful"],
    "Fashion - Men": ["menswear", "casual", "formal", "trendy", "comfortable", "stylish", "classic", "modern"],
    "Fashion - Women": ["womenswear", "elegant", "chic", "trendy", "comfortable", "stylish", "gorgeous", "fashion"],
    "Footwear": ["shoes", "comfortable", "sporty", "casual", "formal", "trendy", "durable", "lightweight"],
    "Home & Kitchen": ["home", "kitchen", "decor", "modern", "functional", "durable", "elegant", "practical"],
    "Beauty & Personal Care": ["beauty", "skincare", "organic", "natural", "glow", "hydrating", "nourishing", "premium"],
    "Gaming": ["gaming", "esports", "rgb", "performance", "competitive", "immersive", "pro", "gamer"],
    "Books": ["reading", "bestseller", "fiction", "knowledge", "learning", "entertainment", "inspiring", "popular"],
}
