import axios from 'axios'

const api = axios.create({
    baseURL: 'http://localhost:8000',
    headers: {
        'Content-Type': 'application/json'
    }
})

// Products
export const getProducts = async (params) => {
    const response = await api.get('/products', { params })
    return response.data
}

export const getProduct = async (id) => {
    const response = await api.get(`/products/${id}`)
    return response.data
}

export const getSimilarProducts = async (id, count = 10) => {
    const response = await api.get(`/products/${id}/similar`, { params: { count } })
    return response.data
}

export const getCategories = async () => {
    const response = await api.get('/products/categories')
    return response.data
}

// Recommendations
export const getRecommendations = async (params) => {
    const response = await api.get('/recommend', { params })
    return response.data
}

export const getForYouFeed = async (page = 1, pageSize = 20) => {
    const response = await api.get('/for-you', { params: { page, page_size: pageSize } })
    return response.data
}

export const getTrending = async (category, count = 10) => {
    const response = await api.get('/trending', { params: { category, count } })
    return response.data
}

// Event tracking
export const trackEvent = async (productId, eventType, metadata = {}) => {
    const response = await api.post('/track-event', {
        product_id: productId,
        event_type: eventType,
        ...metadata
    })
    return response.data
}

// Chat
export const sendChatMessage = async (message, sessionId, history = []) => {
    const response = await api.post('/chat', {
        message,
        session_id: sessionId,
        history
    })
    return response.data
}

export const visualSearch = async (imageBase64, count = 10) => {
    const response = await api.post('/chat/visual-search', null, {
        params: { image_base64: imageBase64, count }
    })
    return response.data
}

// Admin
export const getAdminMetrics = async () => {
    const response = await api.get('/admin/metrics')
    return response.data
}

export const getRealtimeStats = async () => {
    const response = await api.get('/admin/stats/realtime')
    return response.data
}

export default api
