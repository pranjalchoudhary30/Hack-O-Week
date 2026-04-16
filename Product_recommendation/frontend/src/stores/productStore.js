import { create } from 'zustand'

export const useProductStore = create((set, get) => ({
    // Filters
    filters: {
        category: null,
        minPrice: null,
        maxPrice: null,
        brand: null,
        search: '',
        sortBy: 'trending'
    },

    // Cart
    cart: [],

    // Recently viewed
    recentlyViewed: [],

    setFilter: (key, value) => {
        set((state) => ({
            filters: { ...state.filters, [key]: value }
        }))
    },

    setFilters: (filters) => {
        set((state) => ({
            filters: { ...state.filters, ...filters }
        }))
    },

    resetFilters: () => {
        set({
            filters: {
                category: null,
                minPrice: null,
                maxPrice: null,
                brand: null,
                search: '',
                sortBy: 'trending'
            }
        })
    },

    addToCart: (product) => {
        set((state) => {
            const exists = state.cart.find(item => item.id === product.id)
            if (exists) {
                return {
                    cart: state.cart.map(item =>
                        item.id === product.id
                            ? { ...item, quantity: item.quantity + 1 }
                            : item
                    )
                }
            }
            return { cart: [...state.cart, { ...product, quantity: 1 }] }
        })
    },

    removeFromCart: (productId) => {
        set((state) => ({
            cart: state.cart.filter(item => item.id !== productId)
        }))
    },

    updateCartQuantity: (productId, quantity) => {
        if (quantity <= 0) {
            get().removeFromCart(productId)
            return
        }
        set((state) => ({
            cart: state.cart.map(item =>
                item.id === productId ? { ...item, quantity } : item
            )
        }))
    },

    clearCart: () => set({ cart: [] }),

    addToRecentlyViewed: (product) => {
        set((state) => {
            const filtered = state.recentlyViewed.filter(p => p.id !== product.id)
            return {
                recentlyViewed: [product, ...filtered].slice(0, 10)
            }
        })
    },

    getCartTotal: () => {
        return get().cart.reduce((total, item) => total + item.price * item.quantity, 0)
    },

    getCartCount: () => {
        return get().cart.reduce((count, item) => count + item.quantity, 0)
    }
}))
