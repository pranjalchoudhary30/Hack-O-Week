import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
    ArrowLeft, Star, ShoppingCart, Heart, Share2,
    Check, Truck, Shield, RotateCcw, ChevronRight
} from 'lucide-react'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'
import { getProduct, getSimilarProducts, trackEvent } from '../services/api'
import { useProductStore } from '../stores/productStore'
import { useEffect, useState } from 'react'
import { getProductImage } from '../utils/imageHelpers'

export default function ProductPage() {
    const { id } = useParams()
    const { addToCart, addToRecentlyViewed } = useProductStore()
    const [imageError, setImageError] = useState(false)

    const { data: product, isLoading } = useQuery({
        queryKey: ['product', id],
        queryFn: () => getProduct(id),
        enabled: !!id
    })

    const { data: similarProducts, isLoading: loadingSimilar } = useQuery({
        queryKey: ['similar', id],
        queryFn: () => getSimilarProducts(id, 8),
        enabled: !!id
    })

    useEffect(() => {
        if (product) {
            addToRecentlyViewed(product)
            trackEvent(product.id, 'view', { source: 'product_page' }).catch(console.error)
            setImageError(false)
        }
    }, [product, addToRecentlyViewed])

    const handleAddToCart = async () => {
        if (product) {
            addToCart(product)
            await trackEvent(product.id, 'cart', { source: 'product_page' }).catch(console.error)
        }
    }

    if (isLoading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="aspect-square skeleton rounded-2xl" />
                    <div className="space-y-4">
                        <div className="h-8 w-3/4 skeleton rounded" />
                        <div className="h-4 w-1/4 skeleton rounded" />
                        <div className="h-6 w-1/3 skeleton rounded" />
                        <div className="h-32 skeleton rounded" />
                        <div className="h-12 w-full skeleton rounded" />
                    </div>
                </div>
            </div>
        )
    }

    if (!product) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 text-center">
                <h1 className="text-2xl font-bold mb-4">Product not found</h1>
                <Link to="/" className="btn-primary">Go Home</Link>
            </div>
        )
    }

    const discount = product.original_price
        ? Math.round((1 - product.price / product.original_price) * 100)
        : 0

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm text-surface-500 mb-6">
                <Link to="/" className="hover:text-primary-600 transition-colors flex items-center gap-1">
                    <ArrowLeft className="w-4 h-4" />
                    Back
                </Link>
                <ChevronRight className="w-4 h-4" />
                <span>{product.category}</span>
                {product.subcategory && (
                    <>
                        <ChevronRight className="w-4 h-4" />
                        <span>{product.subcategory}</span>
                    </>
                )}
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                {/* Product Image */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="relative"
                >
                    <div className="aspect-square rounded-3xl overflow-hidden bg-surface-100 dark:bg-surface-800">
                        <img
                            src={getProductImage(product, imageError)}
                            alt={product.title}
                            className="w-full h-full object-cover"
                            onError={() => setImageError(true)}
                        />
                    </div>

                    {/* Badges */}
                    <div className="absolute top-4 left-4 flex flex-col gap-2">
                        {product.trending_score > 0.7 && (
                            <span className="badge badge-trending">🔥 Trending</span>
                        )}
                        {discount > 0 && (
                            <span className="badge bg-red-500 text-white">-{discount}% OFF</span>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="absolute top-4 right-4 flex flex-col gap-2">
                        <button className="w-10 h-10 rounded-full bg-white/90 dark:bg-surface-900/90 shadow-lg flex items-center justify-center hover:bg-white transition-colors">
                            <Heart className="w-5 h-5" />
                        </button>
                        <button className="w-10 h-10 rounded-full bg-white/90 dark:bg-surface-900/90 shadow-lg flex items-center justify-center hover:bg-white transition-colors">
                            <Share2 className="w-5 h-5" />
                        </button>
                    </div>
                </motion.div>

                {/* Product Details */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                >
                    {/* Brand */}
                    {product.brand && (
                        <p className="text-sm font-medium text-primary-600 dark:text-primary-400">
                            {product.brand}
                        </p>
                    )}

                    {/* Title */}
                    <h1 className="text-2xl md:text-3xl font-display font-bold text-surface-900 dark:text-surface-100">
                        {product.title}
                    </h1>

                    {/* Rating */}
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    className={`w-5 h-5 ${i < Math.round(product.rating || 4.5)
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-surface-300'
                                        }`}
                                />
                            ))}
                        </div>
                        <span className="font-medium">{product.rating?.toFixed(1) || '4.5'}</span>
                        <span className="text-surface-500">
                            ({product.rating_count?.toLocaleString() || '100'} reviews)
                        </span>
                    </div>

                    {/* Price */}
                    <div className="flex items-baseline gap-3">
                        <span className="text-3xl font-bold text-surface-900 dark:text-surface-100">
                            ₹{product.price?.toLocaleString()}
                        </span>
                        {product.original_price && product.original_price > product.price && (
                            <>
                                <span className="text-xl text-surface-400 line-through">
                                    ₹{product.original_price?.toLocaleString()}
                                </span>
                                <span className="text-sm font-semibold text-emerald-600">
                                    Save ₹{(product.original_price - product.price).toLocaleString()}
                                </span>
                            </>
                        )}
                    </div>

                    {/* Description */}
                    <p className="text-surface-600 dark:text-surface-400 leading-relaxed">
                        {product.description || 'No description available for this product.'}
                    </p>

                    {/* Tags */}
                    {product.tags && product.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {product.tags.map((tag) => (
                                <span key={tag} className="badge badge-primary">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* Stock Status */}
                    <div className="flex items-center gap-2">
                        {product.in_stock ? (
                            <>
                                <Check className="w-5 h-5 text-emerald-500" />
                                <span className="text-emerald-600 font-medium">In Stock</span>
                            </>
                        ) : (
                            <span className="text-red-500 font-medium">Out of Stock</span>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4">
                        <button
                            onClick={handleAddToCart}
                            disabled={!product.in_stock}
                            className="btn-primary flex-1 flex items-center justify-center gap-2"
                        >
                            <ShoppingCart className="w-5 h-5" />
                            Add to Cart
                        </button>
                        <button className="btn-secondary px-4">
                            <Heart className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Features */}
                    <div className="grid grid-cols-3 gap-4 pt-6 border-t border-surface-200 dark:border-surface-700">
                        <div className="text-center">
                            <Truck className="w-6 h-6 mx-auto mb-2 text-primary-600" />
                            <p className="text-xs text-surface-600 dark:text-surface-400">Free Shipping</p>
                        </div>
                        <div className="text-center">
                            <Shield className="w-6 h-6 mx-auto mb-2 text-primary-600" />
                            <p className="text-xs text-surface-600 dark:text-surface-400">Secure Payment</p>
                        </div>
                        <div className="text-center">
                            <RotateCcw className="w-6 h-6 mx-auto mb-2 text-primary-600" />
                            <p className="text-xs text-surface-600 dark:text-surface-400">Easy Returns</p>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Similar Products */}
            <section className="mt-16">
                <h2 className="text-2xl font-display font-bold mb-6">Similar Products</h2>

                {loadingSimilar ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {[...Array(4)].map((_, i) => (
                            <ProductCardSkeleton key={i} />
                        ))}
                    </div>
                ) : similarProducts?.products?.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {similarProducts.products.slice(0, 8).map((product, i) => (
                            <ProductCard key={product.id} product={product} index={i} />
                        ))}
                    </div>
                ) : (
                    <p className="text-surface-500">No similar products found.</p>
                )}
            </section>
        </div>
    )
}
