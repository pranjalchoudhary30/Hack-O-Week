/**
 * Helper functions for product images
 */

// Category and Keyword specific fallback images (Unsplash)
// All images are high-quality, square aspect ratio where possible
const CATEGORY_IMAGES = {
    // Electronics & Gadgets
    'laptop': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop',
    'smartphone': 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop',
    'headphone': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop',
    'watch': 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500&h=500&fit=crop',
    'camera': 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&h=500&fit=crop',
    'gaming': 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?w=500&h=500&fit=crop',
    'accessories': 'https://images.unsplash.com/photo-1572569028738-411a2963a109?w=500&h=500&fit=crop',
    'tv': 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500&h=500&fit=crop',
    'electronics': 'https://images.unsplash.com/photo-1498049860654-af1a5c5668ba?w=500&h=500&fit=crop',

    // Fashion - Footwear
    'shoe': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop',
    'sneaker': 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=500&h=500&fit=crop',
    'boot': 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=500&h=500&fit=crop',
    'heels': 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=500&h=500&fit=crop',

    // Fashion - Apperal
    'clothing': 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=500&h=500&fit=crop',
    'men': 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=500&h=500&fit=crop',
    'women': 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&h=500&fit=crop',
    'bag': 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&h=500&fit=crop',
    'sunglasses': 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&h=500&fit=crop',
    'jewelry': 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=500&h=500&fit=crop',

    // Home & Living
    'furniture': 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&h=500&fit=crop',
    'chair': 'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=500&h=500&fit=crop',
    'kitchen': 'https://images.unsplash.com/photo-1556910103-1c02745a30bf?w=500&h=500&fit=crop',
    'decor': 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=500&h=500&fit=crop',
    'home': 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=500&h=500&fit=crop',

    // Beauty
    'perfume': 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=500&h=500&fit=crop',
    'makeup': 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=500&h=500&fit=crop',
    'skincare': 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=500&h=500&fit=crop',
    'beauty': 'https://images.unsplash.com/photo-1612817288484-96916a081a9a?w=500&h=500&fit=crop',

    // Others
    'toy': 'https://images.unsplash.com/photo-1566576912902-1dcd4798e852?w=500&h=500&fit=crop',
    'book': 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=500&h=500&fit=crop',
    'sport': 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=500&h=500&fit=crop',

    // Default
    'default': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop'
}

/**
 * Get appropriate image URL for a product
 * Handles checking for valid URLs and providing category/title-based fallbacks
 */
export const getProductImage = (product, isError = false) => {
    // If it's a known error or missing/invalid URL, return fallback
    if (isError || !product?.image_url || product.image_url === 'nan') {
        // Construct a search string from all available metadata
        const textToMatch = `${product?.title || ''} ${product?.category || ''} ${product?.subcategory || ''}`;
        return getFallbackImage(textToMatch);
    }

    return product.image_url;
}

/**
 * Get fallback image based on keywords in title/category
 */
export const getFallbackImage = (text) => {
    if (!text) return CATEGORY_IMAGES.default;

    const lowerText = text.toLowerCase();

    // ---------------------------------------------------------
    // Priority 1: Specific Product Types (Title usually contains these)
    // ---------------------------------------------------------

    // Electronics
    if (lowerText.includes('laptop') || lowerText.includes('macbook') || lowerText.includes('notebook') || lowerText.includes('chromebook')) return CATEGORY_IMAGES.laptop;
    if (lowerText.includes('phone') || lowerText.includes('iphone') || lowerText.includes('android') || lowerText.includes('galaxy') || lowerText.includes('pixel')) return CATEGORY_IMAGES.smartphone;
    if (lowerText.includes('watch') || lowerText.includes('smartwatch')) return CATEGORY_IMAGES.watch;
    if (lowerText.includes('headphone') || lowerText.includes('earphone') || lowerText.includes('buds') || lowerText.includes('airpods')) return CATEGORY_IMAGES.headphone;
    if (lowerText.includes('camera') || lowerText.includes('dslr') || lowerText.includes('lens')) return CATEGORY_IMAGES.camera;
    if (lowerText.includes('game') || lowerText.includes('console') || lowerText.includes('ps5') || lowerText.includes('xbox') || lowerText.includes('nintendo') || lowerText.includes('controller')) return CATEGORY_IMAGES.gaming;
    if (lowerText.includes('tv') || lowerText.includes('television') || lowerText.includes('monitor')) return CATEGORY_IMAGES.tv;

    // Footwear
    if (lowerText.includes('shoe') || lowerText.includes('sneaker') || lowerText.includes('trainer') || lowerText.includes('runner')) return CATEGORY_IMAGES.sneaker;
    if (lowerText.includes('boot')) return CATEGORY_IMAGES.boot;
    if (lowerText.includes('heel') || lowerText.includes('pump')) return CATEGORY_IMAGES.heels;
    if (lowerText.includes('sandal') || lowerText.includes('slipper')) return CATEGORY_IMAGES.shoe;

    // Apparel & Accessories
    if (lowerText.includes('bag') || lowerText.includes('backpack') || lowerText.includes('purse') || lowerText.includes('wallet')) return CATEGORY_IMAGES.bag;
    if (lowerText.includes('glass') || lowerText.includes('spectacle')) return CATEGORY_IMAGES.sunglasses;
    if (lowerText.includes('ring') || lowerText.includes('necklace') || lowerText.includes('pendant') || lowerText.includes('earring')) return CATEGORY_IMAGES.jewelry;
    if (lowerText.includes('dress') || lowerText.includes('gown') || lowerText.includes('skirt')) return CATEGORY_IMAGES.women;
    if (lowerText.includes('shirt') || lowerText.includes('pant') || lowerText.includes('trouser') || lowerText.includes('jacket') || lowerText.includes('coat') || lowerText.includes('hoodie')) return CATEGORY_IMAGES.clothing;

    // Beauty
    if (lowerText.includes('perfume') || lowerText.includes('fragrance') || lowerText.includes('eau de') || lowerText.includes('cologne')) return CATEGORY_IMAGES.perfume;
    if (lowerText.includes('lipstick') || lowerText.includes('mascara') || lowerText.includes('foundation') || lowerText.includes('palette') || lowerText.includes('blush')) return CATEGORY_IMAGES.makeup;
    if (lowerText.includes('cream') || lowerText.includes('lotion') || lowerText.includes('serum') || lowerText.includes('moisturizer')) return CATEGORY_IMAGES.skincare;

    // Home
    if (lowerText.includes('chair') || lowerText.includes('sofa') || lowerText.includes('couch') || lowerText.includes('desk') || lowerText.includes('table') || lowerText.includes('bed')) return CATEGORY_IMAGES.furniture;
    if (lowerText.includes('pan') || lowerText.includes('pot') || lowerText.includes('cooker') || lowerText.includes('knife') || lowerText.includes('blender')) return CATEGORY_IMAGES.kitchen;

    // ---------------------------------------------------------
    // Priority 2: Broad Category Matching (If no specific keywords found)
    // ---------------------------------------------------------
    for (const [key, url] of Object.entries(CATEGORY_IMAGES)) {
        if (lowerText.includes(key)) {
            return url;
        }
    }

    return CATEGORY_IMAGES.default;
}
