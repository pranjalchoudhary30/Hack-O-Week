import ChatInterface from '../components/ChatInterface'
import { Sparkles } from 'lucide-react'

export default function ChatPage() {
    return (
        <div className="max-w-4xl mx-auto h-[calc(100vh-5rem)]">
            <div className="h-full glass-card m-4 rounded-3xl overflow-hidden flex flex-col">
                {/* Header */}
                <div className="p-4 border-b border-surface-200 dark:border-surface-800 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-glow">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="font-display font-bold text-lg">Shopping Assistant</h1>
                        <p className="text-xs text-surface-500">AI-powered product discovery</p>
                    </div>
                </div>

                {/* Chat Interface */}
                <div className="flex-1 overflow-hidden">
                    <ChatInterface />
                </div>
            </div>
        </div>
    )
}
