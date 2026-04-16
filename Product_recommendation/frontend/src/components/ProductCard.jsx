import { useState } from 'react'
import { motion } from 'framer-motion'
import { Heart, ShoppingCart, Star, TrendingUp, Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useProductStore } from '../stores/productStore'
import { trackEvent } from '../services/api'
import { getProductImage } from '../utils/imageHelpers'

export default function ProductCard({ product, reason, index = 0 }) {
    const { addToCart, addToRecentlyViewed } = useProductStore()
    const [imageError, setImageError] = useState(false)

    const handleClick = async () => {
        addToRecentlyViewed(product)
        try {
            await trackEvent(product.id, 'click', { source: 'product_card' })
        } catch (error) {
            console.error('Failed to track click:', error)
        }
    }

    const handleAddToCart = async (e) => {
        e.preventDefault()
        e.stopPropagation()
        addToCart(product)
        try {
            await trackEvent(product.id, 'cart', { source: 'product_card' })
        } catch (error) {
            console.error('Failed to track cart:', error)
        }
    }

    const discount = product.original_price
        ? Math.round((1 - product.price / product.original_price) * 100)
        : 0

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
        >
            <Link
                to={`/product/${product.id}`}
                onClick={handleClick}
                className="product-card block"
            >
                {/* Image */}
                <div className="relative aspect-square overflow-hidden bg-surface-100 dark:bg-surface-800">
                    <img
                        src={getProductImage(product, imageError)}
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        loading="lazy"
                        onError={() => setImageError(true)}
                    />

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-2">
                        {product.trending_score > 0.7 && (
                            <span className="badge badge-trending flex items-center gap-1">
                                <TrendingUp className="w-3 h-3" />
                                Trending
                            </span>
                        )}
                        {discount > 0 && (
                            <span className="badge bg-red-500 text-white">
                                -{discount}%
                            </span>
                        )}
                    </div>

                    {/* Quick Actions */}
                    <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                            className="w-9 h-9 rounded-full bg-white/90 dark:bg-surface-900/90 shadow-lg flex items-center justify-center hover:bg-white dark:hover:bg-surface-800 transition-colors"
                            onClick={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                            }}
                        >
                            <Heart className="w-4 h-4 text-surface-600 dark:text-surface-400" />
                        </button>
                        <button
                            className="w-9 h-9 rounded-full bg-white/90 dark:bg-surface-900/90 shadow-lg flex items-center justify-center hover:bg-white dark:hover:bg-surface-800 transition-colors"
                            onClick={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                            }}
                        >
                            <Eye className="w-4 h-4 text-surface-600 dark:text-surface-400" />
                        </button>
                    </div>

                    {/* Add to Cart Button */}
                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                            onClick={handleAddToCart}
                            className="w-full py-2.5 rounded-xl bg-white text-surface-900 font-semibold flex items-center justify-center gap-2 hover:bg-surface-100 transition-colors"
                        >
                            <ShoppingCart className="w-4 h-4" />
                            Add to Cart
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-4">
                    {/* Brand */}
                    {product.brand && (
                        <p className="text-xs font-medium text-primary-600 dark:text-primary-400 mb-1">
                            {product.brand}
                        </p>
                    )}

                    {/* Title */}
                    <h3 className="font-medium text-surface-900 dark:text-surface-100 line-clamp-2 mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        {product.title}
                    </h3>

                    {/* Rating */}
                    <div className="flex items-center gap-2 mb-2">
                        <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                            <span className="text-sm font-medium">{product.rating?.toFixed(1) || '4.5'}</span>
                        </div>
                        <span className="text-xs text-surface-400">
                            ({product.rating_count?.toLocaleString() || '100'} reviews)
                        </span>
                    </div>

                    {/* Price */}
                    <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-surface-900 dark:text-surface-100">
                            ₹{product.price?.toLocaleString()}
                        </span>
                        {product.original_price && product.original_price > product.price && (
                            <span className="text-sm text-surface-400 line-through">
                                ₹{product.original_price?.toLocaleString()}
                            </span>
                        )}
                    </div>

                    {/* Recommendation Reason */}
                    {(reason || product.recommendation_reason) && (
                        <p className="mt-2 text-xs text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/50 px-2 py-1 rounded-lg">
                            ✨ {reason || product.recommendation_reason}
                        </p>
                    )}
                </div>
            </Link>
        </motion.div>
    )
}

// Skeleton loader for product cards
export function ProductCardSkeleton() {
    return (
        <div className="product-card">
            <div className="aspect-square skeleton" />
            <div className="p-4 space-y-3">
                <div className="h-3 w-16 skeleton rounded" />
                <div className="h-4 w-full skeleton rounded" />
                <div className="h-4 w-3/4 skeleton rounded" />
                <div className="h-5 w-24 skeleton rounded" />
            </div>
        </div>
    )
}
