import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Home, MessageSquare, Camera, Settings } from 'lucide-react'
import { useThemeStore } from './stores/themeStore'
import Navbar from './components/Navbar'
import Dock from './components/Dock'
import HomePage from './pages/HomePage'
import ProductPage from './pages/ProductPage'
import ChatPage from './pages/ChatPage'
import VisualSearchPage from './pages/VisualSearchPage'
import AdminDashboard from './pages/AdminDashboard'
import AuthModal from './components/AuthModal'
import Loader from './components/Loader'
import { useAuthStore } from './stores/authStore'

function App() {
    const { isDark } = useThemeStore()
    const { showAuthModal, setShowAuthModal, checkAuth } = useAuthStore()
    const location = useLocation()
    const navigate = useNavigate()
    const [isInitialLoading, setIsInitialLoading] = useState(true)
    const [isNavigating, setIsNavigating] = useState(false)

    // Dock navigation items
    const dockItems = [
        { icon: <Home size={22} />, label: 'Home', onClick: () => navigate('/') },
        { icon: <MessageSquare size={22} />, label: 'Assistant', onClick: () => navigate('/chat') },
        { icon: <Camera size={22} />, label: 'Visual Search', onClick: () => navigate('/visual-search') },
        { icon: <Settings size={22} />, label: 'Admin', onClick: () => navigate('/admin') },
    ]

    useEffect(() => {
        // Check for existing token
        checkAuth()

        // Initial loading screen - show for 2 seconds
        const timer = setTimeout(() => {
            setIsInitialLoading(false)
        }, 2000)

        return () => clearTimeout(timer)
    }, [checkAuth])

    // Show loader when route changes
    useEffect(() => {
        if (!isInitialLoading) {
            setIsNavigating(true)
            const timer = setTimeout(() => {
                setIsNavigating(false)
            }, 800) // Shorter duration for route transitions

            return () => clearTimeout(timer)
        }
    }, [location.pathname])

    useEffect(() => {
        // Apply dark mode
        if (isDark) {
            document.documentElement.classList.add('dark')
        } else {
            document.documentElement.classList.remove('dark')
        }
    }, [isDark])

    // Show loader during initial load
    if (isInitialLoading) {
        return <Loader />
    }

    return (
        <div className="min-h-screen transition-colors duration-300">
            {/* Show loader during navigation */}
            <AnimatePresence>
                {isNavigating && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        <Loader />
                    </motion.div>
                )}
            </AnimatePresence>

            <Navbar />

            {/* Side Dock Navigation */}
            <Dock
                items={dockItems}
                baseItemSize={50}
                magnification={70}
                distance={140}
            />

            <main className="pt-16 pr-24">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={location.pathname}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        <Routes location={location}>
                            <Route path="/" element={<HomePage />} />
                            <Route path="/product/:id" element={<ProductPage />} />
                            <Route path="/chat" element={<ChatPage />} />
                            <Route path="/visual-search" element={<VisualSearchPage />} />
                            <Route path="/admin" element={<AdminDashboard />} />
                        </Routes>
                    </motion.div>
                </AnimatePresence>
            </main>

            {showAuthModal && (
                <AuthModal onClose={() => setShowAuthModal(false)} />
            )}
        </div>
    )
}

export default App
