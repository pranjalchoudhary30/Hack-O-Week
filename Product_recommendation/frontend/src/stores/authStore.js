import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../services/api'

export const useAuthStore = create(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
            showAuthModal: false,

            setShowAuthModal: (show) => set({ showAuthModal: show }),

            login: async (email, password) => {
                set({ isLoading: true })
                try {
                    const formData = new URLSearchParams()
                    formData.append('username', email)
                    formData.append('password', password)

                    const response = await api.post('/auth/login', formData, {
                        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
                    })

                    const { access_token, user } = response.data

                    set({
                        user,
                        token: access_token,
                        isAuthenticated: true,
                        isLoading: false,
                        showAuthModal: false
                    })

                    // Set token for future requests
                    api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`

                    return { success: true }
                } catch (error) {
                    set({ isLoading: false })
                    return {
                        success: false,
                        error: error.response?.data?.detail || 'Login failed'
                    }
                }
            },

            // Google OAuth login - client-side only (stores user locally)
            googleLogin: async (credential) => {
                set({ isLoading: true })
                try {
                    // Decode the JWT from Google
                    const payload = JSON.parse(atob(credential.split('.')[1]))

                    // Create a user object from Google data
                    const user = {
                        id: payload.sub,
                        email: payload.email,
                        full_name: payload.name,
                        picture: payload.picture,
                        provider: 'google'
                    }

                    set({
                        user,
                        token: credential,
                        isAuthenticated: true,
                        isLoading: false,
                        showAuthModal: false
                    })

                    return { success: true }
                } catch (error) {
                    set({ isLoading: false })
                    return {
                        success: false,
                        error: 'Google login failed'
                    }
                }
            },

            register: async (email, password, fullName) => {
                set({ isLoading: true })
                try {
                    const response = await api.post('/auth/register', {
                        email,
                        password,
                        full_name: fullName
                    })

                    const { access_token, user } = response.data

                    set({
                        user,
                        token: access_token,
                        isAuthenticated: true,
                        isLoading: false,
                        showAuthModal: false
                    })

                    api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`

                    return { success: true }
                } catch (error) {
                    set({ isLoading: false })
                    return {
                        success: false,
                        error: error.response?.data?.detail || 'Registration failed'
                    }
                }
            },

            logout: () => {
                set({
                    user: null,
                    token: null,
                    isAuthenticated: false
                })
                delete api.defaults.headers.common['Authorization']
            },

            checkAuth: () => {
                const token = get().token
                if (token) {
                    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
                    set({ isAuthenticated: true })
                }
            },

            updateUser: async (updates) => {
                try {
                    const response = await api.put('/auth/me', updates)
                    set({ user: response.data })
                    return { success: true }
                } catch (error) {
                    return {
                        success: false,
                        error: error.response?.data?.detail || 'Update failed'
                    }
                }
            }
        }),
        {
            name: 'shopsense-auth',
            partialize: (state) => ({ user: state.user, token: state.token })
        }
    )
)
