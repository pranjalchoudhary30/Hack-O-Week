import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, ShoppingCart, User, LayoutDashboard } from 'lucide-react'
import { useThemeStore } from '../stores/themeStore'
import { useAuthStore } from '../stores/authStore'
import { useProductStore } from '../stores/productStore'
import Shuffle from './Shuffle'
import AnimatedThemeToggler from './AnimatedThemeToggler'

export default function Navbar() {
    const navigate = useNavigate()
    const { isDark } = useThemeStore()
    const { isAuthenticated, user, logout, setShowAuthModal } = useAuthStore()
    const { getCartCount, setFilter } = useProductStore()
    const [showUserMenu, setShowUserMenu] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')

    const cartCount = getCartCount()

    const handleSearch = (e) => {
        e.preventDefault()
        if (searchQuery.trim()) {
            setFilter('search', searchQuery)
            navigate('/')
        }
    }

    return (
        <nav className="fixed top-0 left-0 right-0 z-50">
            <div className="glass-card mx-4 mt-4 rounded-2xl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <Link to="/" className="flex items-center group">
                            <Shuffle
                                text="PIXKART"
                                className="shuffle-sm"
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
                                loopDelay={5}
                                tag="span"
                                style={{ color: isDark ? '#fff' : '#000' }}
                            />
                        </Link>

                        {/* Search Bar */}
                        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
                            <div className="relative w-full">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search products..."
                                    className="input-field pl-10 pr-4 py-2.5"
                                />
                            </div>
                        </form>

                        {/* Right Actions */}
                        <div className="flex items-center gap-2">
                            {/* Theme Toggle */}
                            <AnimatedThemeToggler />

                            {/* Cart */}
                            <button className="btn-ghost p-2 rounded-xl relative">
                                <ShoppingCart className="w-5 h-5" />
                                {cartCount > 0 && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                                        {cartCount}
                                    </span>
                                )}
                            </button>

                            {/* User Menu */}
                            {isAuthenticated ? (
                                <div className="relative">
                                    <button
                                        onClick={() => setShowUserMenu(!showUserMenu)}
                                        className="btn-ghost p-2 rounded-xl flex items-center gap-2"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                                            <span className="text-white font-semibold text-sm">
                                                {user?.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                                            </span>
                                        </div>
                                    </button>

                                    <AnimatePresence>
                                        {showUserMenu && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: 10 }}
                                                className="absolute right-0 mt-2 w-48 glass-card rounded-xl overflow-hidden"
                                            >
                                                <div className="p-3 border-b border-surface-200 dark:border-surface-700">
                                                    <p className="font-medium truncate">{user?.full_name || 'User'}</p>
                                                    <p className="text-sm text-surface-500 truncate">{user?.email}</p>
                                                </div>
                                                {user?.is_admin === 'true' && (
                                                    <Link
                                                        to="/admin"
                                                        className="flex items-center gap-2 px-3 py-2 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
                                                        onClick={() => setShowUserMenu(false)}
                                                    >
                                                        <LayoutDashboard className="w-4 h-4" />
                                                        <span>Admin Dashboard</span>
                                                    </Link>
                                                )}
                                                <button
                                                    onClick={() => {
                                                        logout()
                                                        setShowUserMenu(false)
                                                    }}
                                                    className="w-full text-left px-3 py-2 text-red-500 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
                                                >
                                                    Sign Out
                                                </button>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setShowAuthModal(true)}
                                    className="btn-primary text-sm py-2"
                                >
                                    Sign In
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    )
}
