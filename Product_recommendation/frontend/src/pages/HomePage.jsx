import { useState } from 'react'
import { useQuery, useInfiniteQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { TrendingUp, Sparkles, Filter, ChevronDown, X } from 'lucide-react'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'
import BudgetSlider from '../components/BudgetSlider'
import Shuffle from '../components/Shuffle'
import Carousel from '../components/Carousel'
import { getProducts, getRecommendations, getTrending, getCategories } from '../services/api'
import { useProductStore } from '../stores/productStore'
import { useAuthStore } from '../stores/authStore'

// Hero product images for carousel
const heroProducts = [
    { id: 1, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop', title: 'Premium Watch', label: 'Watches' },
    { id: 2, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop', title: 'Headphones', label: 'Audio' },
    { id: 3, image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=400&fit=crop', title: 'Camera', label: 'Electronics' },
    { id: 4, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop', title: 'Sneakers', label: 'Sneakers' },
    { id: 5, image: 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=400&h=400&fit=crop', title: 'Perfume', label: 'Fragrance' },
    { id: 6, image: 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400&h=400&fit=crop', title: 'Sunglasses', label: 'Accessories' },
]

export default function HomePage() {
    const { filters, setFilter, resetFilters } = useProductStore()
    const { isAuthenticated } = useAuthStore()
    const [showFilters, setShowFilters] = useState(false)
    const [budgetRange, setBudgetRange] = useState([0, 200000])

    // Fetch recommendations for authenticated users
    const { data: recommendations, isLoading: loadingRecs } = useQuery({
        queryKey: ['recommendations', isAuthenticated],
        queryFn: () => getRecommendations({ count: 12 }),
        enabled: isAuthenticated
    })

    // Fetch trending products
    const { data: trending, isLoading: loadingTrending } = useQuery({
        queryKey: ['trending'],
        queryFn: () => getTrending(null, 8)
    })

    // Fetch products based on filters with infinite pagination
    const {
        data: productsData,
        isLoading: loadingProducts,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage
    } = useInfiniteQuery({
        queryKey: ['products', filters, budgetRange],
        queryFn: ({ pageParam = 1 }) => getProducts({
            page: pageParam,
            page_size: 20,
            category: filters.category,
            min_price: budgetRange[0] > 0 ? budgetRange[0] : undefined,
            max_price: budgetRange[1] < 200000 ? budgetRange[1] : undefined,
            search: filters.search || undefined,
            sort_by: filters.sortBy
        }),
        getNextPageParam: (lastPage) => {
            if (lastPage.has_more) {
                return lastPage.page + 1
            }
            return undefined
        },
        initialPageParam: 1
    })

    // Fetch categories
    const { data: categoriesData } = useQuery({
        queryKey: ['categories'],
        queryFn: getCategories
    })

    const categories = categoriesData?.categories || []

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
            {/* Hero Section */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-mint-200 via-primary-500 to-accent-600 mb-12">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0" style={{
                        backgroundImage: 'radial-gradient(circle at 25px 25px, white 2px, transparent 0)',
                        backgroundSize: '50px 50px'
                    }} />
                </div>

                <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
                    {/* Left content */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-xl"
                    >
                        <div className="mb-6">
                            <Shuffle
                                text="PIXKART"
                                shuffleDirection="right"
                                duration={0.35}
                                animationMode="evenodd"
                                shuffleTimes={1}
                                ease="power3.out"
                                stagger={0.03}
                                threshold={0.1}
                                triggerOnce={false}
                                triggerOnHover
                                respectReducedMotion={true}
                                loop={true}
                                loopDelay={4}
                                tag="h1"
                                style={{ color: '#000' }}
                            />
                        </div>
                        <p className="text-lg text-gray-800 mb-6">
                            AI-powered recommendations tailored to your style, preferences, and budget.
                            Discover products you'll love.
                        </p>
                        <div className="flex gap-4 flex-wrap">
                            <button className="px-6 py-3 bg-black text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors">
                                Start Shopping
                            </button>
                            <button className="px-6 py-3 bg-black/20 text-black font-semibold rounded-xl hover:bg-black/30 transition-colors backdrop-blur">
                                How It Works
                            </button>
                        </div>
                    </motion.div>

                    {/* Right - Product Carousel */}
                    <div className="relative" style={{ height: '380px' }}>
                        <Carousel
                            items={heroProducts}
                            baseWidth={320}
                            autoplay={true}
                            autoplayDelay={3000}
                            pauseOnHover={true}
                            loop={true}
                        />
                    </div>
                </div>
            </section>

            {/* Personalized Section (Authenticated Users) */}
            {isAuthenticated && (
                <section className="mb-12">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                            <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        <h2 className="text-2xl font-display font-bold">For You</h2>
                    </div>

                    {loadingRecs ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                            {[...Array(8)].map((_, i) => (
                                <ProductCardSkeleton key={i} />
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                            {recommendations?.products?.slice(0, 8).map((product, i) => (
                                <ProductCard key={product.id} product={product} index={i} />
                            ))}
                        </div>
                    )}
                </section>
            )}

            {/* Trending Section */}
            <section className="mb-12">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-2xl font-display font-bold">Trending Now</h2>
                </div>

                {loadingTrending ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {[...Array(8)].map((_, i) => (
                            <ProductCardSkeleton key={i} />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {trending?.products?.slice(0, 8).map((product, i) => (
                            <ProductCard key={product.id} product={product} index={i} />
                        ))}
                    </div>
                )}
            </section>

            {/* All Products with Filters */}
            <section>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-display font-bold">All Products</h2>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="btn-secondary flex items-center gap-2"
                    >
                        <Filter className="w-4 h-4" />
                        Filters
                        <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                    </button>
                </div>

                {/* Filters Panel */}
                {showFilters && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="glass-card p-6 mb-6 rounded-2xl"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Categories */}
                            <div>
                                <label className="text-sm font-medium text-surface-600 dark:text-surface-400 mb-3 block">
                                    Category
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {categories.slice(0, 6).map((cat) => (
                                        <button
                                            key={cat.name}
                                            onClick={() => setFilter('category', filters.category === cat.name ? null : cat.name)}
                                            className={`px-3 py-1.5 text-sm rounded-full transition-colors ${filters.category === cat.name
                                                ? 'bg-primary-600 text-white'
                                                : 'bg-surface-100 dark:bg-surface-800 hover:bg-surface-200 dark:hover:bg-surface-700'
                                                }`}
                                        >
                                            {cat.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Budget */}
                            <div>
                                <BudgetSlider
                                    min={0}
                                    max={200000}
                                    value={budgetRange}
                                    onChange={setBudgetRange}
                                />
                            </div>

                            {/* Sort */}
                            <div>
                                <label className="text-sm font-medium text-surface-600 dark:text-surface-400 mb-3 block">
                                    Sort By
                                </label>
                                <select
                                    value={filters.sortBy}
                                    onChange={(e) => setFilter('sortBy', e.target.value)}
                                    className="input-field"
                                >
                                    <option value="trending">Trending</option>
                                    <option value="price_low">Price: Low to High</option>
                                    <option value="price_high">Price: High to Low</option>
                                    <option value="rating">Top Rated</option>
                                    <option value="newest">Newest</option>
                                </select>
                            </div>
                        </div>

                        {/* Active Filters */}
                        {(filters.category || filters.search || budgetRange[0] > 0 || budgetRange[1] < 200000) && (
                            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-surface-200 dark:border-surface-700">
                                <span className="text-sm text-surface-500">Active filters:</span>
                                {filters.category && (
                                    <span className="badge badge-primary flex items-center gap-1">
                                        {filters.category}
                                        <X className="w-3 h-3 cursor-pointer" onClick={() => setFilter('category', null)} />
                                    </span>
                                )}
                                {filters.search && (
                                    <span className="badge badge-primary flex items-center gap-1">
                                        "{filters.search}"
                                        <X className="w-3 h-3 cursor-pointer" onClick={() => setFilter('search', '')} />
                                    </span>
                                )}
                                <button
                                    onClick={() => {
                                        resetFilters()
                                        setBudgetRange([0, 200000])
                                    }}
                                    className="text-sm text-primary-600 dark:text-primary-400 ml-auto"
                                >
                                    Clear all
                                </button>
                            </div>
                        )}
                    </motion.div>
                )}

                {/* Products Grid */}
                {loadingProducts ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {[...Array(12)].map((_, i) => (
                            <ProductCardSkeleton key={i} />
                        ))}
                    </div>
                ) : productsData?.pages?.flatMap(p => p.products)?.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {productsData.pages.flatMap(page => page.products).map((product, i) => (
                            <ProductCard key={product.id} product={product} index={i} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <p className="text-surface-500 text-lg">No products found matching your criteria.</p>
                        <button
                            onClick={() => {
                                resetFilters()
                                setBudgetRange([0, 200000])
                            }}
                            className="btn-primary mt-4"
                        >
                            Reset Filters
                        </button>
                    </div>
                )}

                {/* Load More */}
                {hasNextPage && (
                    <div className="text-center mt-8">
                        <button
                            onClick={() => fetchNextPage()}
                            disabled={isFetchingNextPage}
                            className="btn-secondary min-w-[200px]"
                        >
                            {isFetchingNextPage ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Loading...
                                </span>
                            ) : (
                                'Load More Products'
                            )}
                        </button>
                    </div>
                )}
            </section>
        </div>
    )
}
