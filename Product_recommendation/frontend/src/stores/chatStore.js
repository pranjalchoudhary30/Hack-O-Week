import { create } from 'zustand'

export const useChatStore = create((set, get) => ({
    messages: [],
    isLoading: false,
    sessionId: null,

    initSession: () => {
        const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        set({ sessionId, messages: [] })
    },

    addMessage: (message) => {
        set((state) => ({
            messages: [...state.messages, {
                ...message,
                id: Date.now(),
                timestamp: new Date().toISOString()
            }]
        }))
    },

    setLoading: (isLoading) => set({ isLoading }),

    clearChat: () => {
        set({ messages: [] })
        get().initSession()
    },

    getHistory: () => {
        return get().messages.map(m => ({
            role: m.role,
            content: m.content
        }))
    }
}))
