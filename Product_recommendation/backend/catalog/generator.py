"""
Large-Scale Product Catalog Generator
Generates 10,000+ realistic products for e-commerce AI recommendations
"""
import random
import uuid
import json
import csv
from datetime import datetime, timedelta
from typing import List, Dict, Optional
from pathlib import Path

from catalog.product_templates import CATEGORIES, DESCRIPTION_TEMPLATES, TAGS_BY_CATEGORY


class ProductGenerator:
    """Generates realistic e-commerce products at scale"""
    
    def __init__(self, total_products: int = 10000):
        self.total_products = total_products
        self.products = []
        self.category_distribution = self._calculate_distribution()
    
    def _calculate_distribution(self) -> Dict[str, int]:
        """Calculate how many products per category"""
        categories = list(CATEGORIES.keys())
        base_per_category = self.total_products // len(categories)
        distribution = {}
        
        # Weight certain categories higher
        weights = {
            "Electronics": 1.5,
            "Fashion - Men": 1.2,
            "Fashion - Women": 1.3,
            "Footwear": 1.0,
            "Home & Kitchen": 1.0,
            "Beauty & Personal Care": 0.9,
            "Gaming": 0.8,
            "Books": 0.8,
        }
        
        total_weight = sum(weights.values())
        for cat in categories:
            weight = weights.get(cat, 1.0)
            distribution[cat] = int(self.total_products * (weight / total_weight))
        
        # Adjust to match total
        diff = self.total_products - sum(distribution.values())
        if diff != 0:
            distribution["Electronics"] += diff
        
        return distribution
    
    def _generate_product_name(self, category: str, cat_data: dict, subcategory: str) -> str:
        """Generate a realistic product name"""
        brand = random.choice(cat_data["brands"])
        
        if category == "Electronics":
            models = cat_data.get("models", {}).get(subcategory, ["Pro", "Ultra", "Plus", "Lite"])
            model = random.choice(models)
            year_suffix = random.choice(["", " 2024", " 2025", " Gen " + str(random.randint(2, 5))])
            return f"{brand} {subcategory} {model}{year_suffix}"
        
        elif category in ["Fashion - Men", "Fashion - Women"]:
            style = random.choice(cat_data.get("styles", ["Classic"]))
            color = random.choice(cat_data.get("colors", ["Black"]))
            return f"{brand} {style} {color} {subcategory}"
        
        elif category == "Footwear":
            feature = random.choice(cat_data.get("features", ["Comfortable"]))[:20]
            return f"{brand} {subcategory} - {feature}"
        
        elif category == "Home & Kitchen":
            material = random.choice(cat_data.get("materials", ["Premium"]))
            return f"{brand} {material} {subcategory}"
        
        elif category == "Beauty & Personal Care":
            feature = random.choice(cat_data.get("features", ["Natural"]))
            return f"{brand} {feature} {subcategory}"
        
        elif category == "Gaming":
            feature = random.choice(cat_data.get("features", ["Pro"]))
            return f"{brand} {subcategory} - {feature}"
        
        elif category == "Books":
            genre = random.choice(cat_data.get("genres", ["Fiction"]))
            return f"The {genre} Collection - {subcategory} Edition"
        
        return f"{brand} {subcategory}"
    
    def _generate_description(self, category: str, cat_data: dict, subcategory: str) -> str:
        """Generate a realistic product description"""
        templates = DESCRIPTION_TEMPLATES.get(category, DESCRIPTION_TEMPLATES["Electronics"])
        template = random.choice(templates)
        
        brand = random.choice(cat_data["brands"])
        
        replacements = {
            "{brand}": brand,
            "{subcategory}": subcategory,
            "{model}": random.choice(cat_data.get("models", {}).get(subcategory, ["Premium Series"])),
        }
        
        # Category-specific replacements
        if "features" in cat_data:
            features = random.sample(cat_data["features"], min(3, len(cat_data["features"])))
            replacements.update({
                "{feature1}": features[0] if len(features) > 0 else "Premium",
                "{feature2}": features[1] if len(features) > 1 else "Quality",
                "{feature3}": features[2] if len(features) > 2 else "Advanced",
            })
        
        if "materials" in cat_data:
            replacements["{material}"] = random.choice(cat_data["materials"])
        
        if "colors" in cat_data:
            replacements["{color}"] = random.choice(cat_data["colors"])
        
        if "styles" in cat_data:
            replacements["{style}"] = random.choice(cat_data["styles"])
        
        if "skin_types" in cat_data:
            replacements["{skin_type}"] = random.choice(cat_data["skin_types"])
        
        if "genres" in cat_data:
            replacements["{genre}"] = random.choice(cat_data["genres"])
        
        if "formats" in cat_data:
            replacements["{format}"] = random.choice(cat_data["formats"])
        
        replacements["{occasion}"] = random.choice(["casual wear", "office", "special occasions", "daily use"])
        
        description = template
        for key, value in replacements.items():
            description = description.replace(key, str(value))
        
        return description
    
    def _generate_price(self, cat_data: dict) -> tuple:
        """Generate realistic price with optional discount"""
        min_p, max_p = cat_data["price_range"]
        
        # Use log distribution for more realistic pricing
        log_min, log_max = min_p, max_p
        price = round(random.uniform(log_min, log_max), -1) + random.randint(0, 9) * 10 - 1
        price = max(min_p, min(max_p, price))
        
        # Make prices end in 99 or 49
        price = int(price // 100) * 100 + random.choice([99, 49, 99, 99])
        
        # 30% chance of discount
        original_price = None
        if random.random() < 0.3:
            discount_pct = random.choice([10, 15, 20, 25, 30, 40, 50])
            original_price = int(price / (1 - discount_pct/100))
            original_price = (original_price // 100) * 100 + 99
        
        return price, original_price
    
    def _generate_tags(self, category: str, subcategory: str, brand: str) -> List[str]:
        """Generate relevant tags"""
        base_tags = TAGS_BY_CATEGORY.get(category, ["product"])
        tags = random.sample(base_tags, min(4, len(base_tags)))
        tags.extend([
            category.lower().replace(" ", "-").replace("&", "and"),
            subcategory.lower().replace(" ", "-"),
            brand.lower().replace(" ", "-"),
        ])
        
        # Add seasonal tags
        if random.random() < 0.2:
            tags.append(random.choice(["summer-sale", "winter-collection", "festive", "new-arrival"]))
        
        return list(set(tags))[:8]
    
    def generate_product(self, category: str) -> dict:
        """Generate a single product"""
        cat_data = CATEGORIES[category]
        subcategory = random.choice(cat_data["subcategories"])
        brand = random.choice(cat_data["brands"])
        
        title = self._generate_product_name(category, cat_data, subcategory)
        description = self._generate_description(category, cat_data, subcategory)
        price, original_price = self._generate_price(cat_data)
        
        # Generate metrics
        rating = round(random.uniform(3.2, 5.0), 1)
        rating_count = random.randint(10, 15000)
        view_count = random.randint(100, 100000)
        purchase_count = random.randint(5, int(view_count * 0.1))
        
        # Trending score based on purchases and views
        trending_score = round((purchase_count / max(view_count, 1)) * 100 + random.uniform(0, 20), 2)
        trending_score = min(trending_score, 100)
        
        product = {
            "id": str(uuid.uuid4()),
            "title": title,
            "description": description,
            "brand": brand,
            "price": price,
            "original_price": original_price,
            "currency": "INR",
            "category": category.split(" - ")[0],  # Normalize category
            "subcategory": subcategory,
            "tags": self._generate_tags(category, subcategory, brand),
            "image_url": random.choice(cat_data["images"]),
            "rating": rating,
            "rating_count": rating_count,
            "trending_score": trending_score if random.random() < 0.15 else 0,
            "in_stock": "true" if random.random() > 0.1 else "false",
            "stock_quantity": random.randint(0, 500) if random.random() > 0.1 else 0,
            "view_count": view_count,
            "purchase_count": purchase_count,
            "click_count": random.randint(50, view_count),
            "is_featured": random.random() < 0.05,
            "is_new_arrival": random.random() < 0.1,
            "discount_percentage": int((1 - price/original_price) * 100) if original_price else 0,
            "created_at": (datetime.utcnow() - timedelta(days=random.randint(0, 365))).isoformat(),
        }
        
        return product
    
    def generate_all(self) -> List[dict]:
        """Generate all products"""
        print(f"🚀 Generating {self.total_products} products...")
        
        for category, count in self.category_distribution.items():
            print(f"  📦 {category}: {count} products")
            for _ in range(count):
                self.products.append(self.generate_product(category))
        
        print(f"✅ Generated {len(self.products)} products total")
        return self.products
    
    def export_csv(self, filepath: str = "products.csv"):
        """Export products to CSV"""
        if not self.products:
            self.generate_all()
        
        # Flatten tags for CSV
        csv_products = []
        for p in self.products:
            csv_p = p.copy()
            csv_p["tags"] = "|".join(p["tags"])
            csv_products.append(csv_p)
        
        with open(filepath, 'w', newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=csv_products[0].keys())
            writer.writeheader()
            writer.writerows(csv_products)
        
        print(f"📄 Exported to {filepath}")
    
    def export_json(self, filepath: str = "products.json"):
        """Export products to JSON"""
        if not self.products:
            self.generate_all()
        
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(self.products, f, indent=2, ensure_ascii=False)
        
        print(f"📄 Exported to {filepath}")


def main():
    generator = ProductGenerator(total_products=10000)
    products = generator.generate_all()
    
    # Export to files
    output_dir = Path(__file__).parent / "data"
    output_dir.mkdir(exist_ok=True)
    
    generator.export_csv(str(output_dir / "products.csv"))
    generator.export_json(str(output_dir / "products.json"))
    
    # Print summary
    print("\n📊 Category Distribution:")
    for cat, count in generator.category_distribution.items():
        print(f"  - {cat}: {count}")


if __name__ == "__main__":
    main()
