import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Loader2, Bot, User, Sparkles, X, ShoppingBag } from 'lucide-react'
import { useChatStore } from '../stores/chatStore'
import { sendChatMessage } from '../services/api'
import ProductCard from './ProductCard'

export default function ChatInterface() {
    const [input, setInput] = useState('')
    const messagesEndRef = useRef(null)
    const { messages, isLoading, sessionId, addMessage, setLoading, initSession } = useChatStore()

    useEffect(() => {
        if (!sessionId) {
            initSession()
        }
    }, [sessionId, initSession])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!input.trim() || isLoading) return

        const userMessage = input.trim()
        setInput('')

        // Add user message
        addMessage({
            role: 'user',
            content: userMessage
        })

        setLoading(true)

        try {
            const response = await sendChatMessage(
                userMessage,
                sessionId,
                messages.slice(-10).map(m => ({ role: m.role, content: m.content }))
            )

            // Add assistant response
            addMessage({
                role: 'assistant',
                content: response.message,
                products: response.products,
                intent: response.intent
            })
        } catch (error) {
            addMessage({
                role: 'assistant',
                content: "I'm sorry, I encountered an error. Please try again.",
                products: []
            })
        } finally {
            setLoading(false)
        }
    }

    const suggestions = [
        "Show me wireless headphones under ₹5000",
        "What are the best gaming laptops?",
        "I need running shoes for daily use",
        "Find trending products in electronics"
    ]

    return (
        <div className="flex flex-col h-full">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mb-6 shadow-glow animate-float">
                            <Bot className="w-10 h-10 text-white" />
                        </div>
                        <h2 className="text-2xl font-display font-bold mb-2">Shopping Assistant</h2>
                        <p className="text-surface-500 max-w-md mb-8">
                            Hi! I'm your AI shopping assistant. Tell me what you're looking for, and I'll find the perfect products for you.
                        </p>

                        {/* Suggestions */}
                        <div className="flex flex-wrap gap-2 justify-center max-w-lg">
                            {suggestions.map((suggestion) => (
                                <button
                                    key={suggestion}
                                    onClick={() => setInput(suggestion)}
                                    className="px-4 py-2 text-sm bg-surface-100 dark:bg-surface-800 rounded-full hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <>
                        {messages.map((message, index) => (
                            <motion.div
                                key={message.id || index}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}
                            >
                                {message.role === 'assistant' && (
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0">
                                        <Bot className="w-4 h-4 text-white" />
                                    </div>
                                )}

                                <div className={`max-w-[80%] ${message.role === 'user' ? 'order-first' : ''}`}>
                                    <div className={`chat-bubble ${message.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-assistant'}`}>
                                        <p>{message.content}</p>
                                    </div>

                                    {/* Products */}
                                    {message.products && message.products.length > 0 && (
                                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {message.products.slice(0, 4).map((product, i) => (
                                                <ProductCard key={product.id} product={product} index={i} />
                                            ))}
                                        </div>
                                    )}

                                    {message.products && message.products.length > 4 && (
                                        <p className="mt-2 text-sm text-surface-500">
                                            +{message.products.length - 4} more products found
                                        </p>
                                    )}
                                </div>

                                {message.role === 'user' && (
                                    <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center flex-shrink-0">
                                        <User className="w-4 h-4 text-white" />
                                    </div>
                                )}
                            </motion.div>
                        ))}

                        {isLoading && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex gap-3"
                            >
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                                    <Bot className="w-4 h-4 text-white" />
                                </div>
                                <div className="chat-bubble chat-bubble-assistant flex items-center gap-2">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Searching for products...</span>
                                </div>
                            </motion.div>
                        )}

                        <div ref={messagesEndRef} />
                    </>
                )}
            </div>

            {/* Input */}
            <div className="border-t border-surface-200 dark:border-surface-800 p-4">
                <form onSubmit={handleSubmit} className="flex gap-3">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask me anything about products..."
                        className="input-field flex-1"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isLoading}
                        className="btn-primary px-4"
                    >
                        {isLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <Send className="w-5 h-5" />
                        )}
                    </button>
                </form>
            </div>
        </div>
    )
}
