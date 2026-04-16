import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
    Users, Package, MousePointerClick, TrendingUp,
    ShoppingCart, Eye, BarChart3, Activity
} from 'lucide-react'
import {
    LineChart, Line, AreaChart, Area, BarChart, Bar,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts'
import { getAdminMetrics, getRealtimeStats } from '../services/api'
import { useAuthStore } from '../stores/authStore'
import { Navigate } from 'react-router-dom'

export default function AdminDashboard() {
    const { user, isAuthenticated } = useAuthStore()

    const { data: metrics, isLoading } = useQuery({
        queryKey: ['adminMetrics'],
        queryFn: getAdminMetrics,
        refetchInterval: 30000 // Refresh every 30 seconds
    })

    const { data: realtime } = useQuery({
        queryKey: ['realtimeStats'],
        queryFn: getRealtimeStats,
        refetchInterval: 5000 // Refresh every 5 seconds
    })

    // Redirect non-admin users
    if (!isAuthenticated || user?.is_admin !== 'true') {
        return <Navigate to="/" replace />
    }

    const statCards = [
        { label: 'Total Users', value: metrics?.total_users || 0, icon: Users, color: 'from-blue-500 to-blue-600' },
        { label: 'Total Products', value: metrics?.total_products || 0, icon: Package, color: 'from-emerald-500 to-emerald-600' },
        { label: 'Total Interactions', value: metrics?.total_interactions || 0, icon: MousePointerClick, color: 'from-purple-500 to-purple-600' },
        { label: 'Today\'s Activity', value: metrics?.interactions_today || 0, icon: Activity, color: 'from-orange-500 to-orange-600' },
    ]

    const performanceCards = [
        { label: 'Click-Through Rate', value: `${metrics?.ctr || 0}%`, icon: TrendingUp, color: 'text-emerald-500' },
        { label: 'Conversion Rate', value: `${metrics?.conversion_rate || 0}%`, icon: ShoppingCart, color: 'text-blue-500' },
    ]

    const COLORS = ['#6366f1', '#8b5cf6', '#d946ef', '#f43f5e', '#f97316', '#eab308']

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-display font-bold mb-2">Admin Dashboard</h1>
                <p className="text-surface-500">Monitor your platform's performance and user engagement</p>
            </div>

            {/* Realtime Stats */}
            {realtime && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card p-4 rounded-2xl mb-8"
                >
                    <div className="flex items-center gap-2 mb-3">
                        <Activity className="w-5 h-5 text-emerald-500 animate-pulse" />
                        <h2 className="font-semibold">Real-time Activity (Last 5 minutes)</h2>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                            <p className="text-2xl font-bold">{realtime.last_5_minutes?.views || 0}</p>
                            <p className="text-xs text-surface-500">Views</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold">{realtime.last_5_minutes?.clicks || 0}</p>
                            <p className="text-xs text-surface-500">Clicks</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold">{realtime.last_5_minutes?.cart_adds || 0}</p>
                            <p className="text-xs text-surface-500">Cart Adds</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold">{realtime.active_sessions || 0}</p>
                            <p className="text-xs text-surface-500">Active Sessions</p>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {statCards.map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card p-6 rounded-2xl"
                    >
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-4`}>
                            <stat.icon className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-2xl font-bold mb-1">
                            {isLoading ? '...' : stat.value.toLocaleString()}
                        </p>
                        <p className="text-sm text-surface-500">{stat.label}</p>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* Hourly Activity Chart */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="glass-card p-6 rounded-2xl"
                >
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-primary-600" />
                        Hourly Interactions (24h)
                    </h2>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={metrics?.hourly_interactions || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                                <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
                                <YAxis tick={{ fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(17, 24, 39, 0.9)',
                                        border: 'none',
                                        borderRadius: '8px'
                                    }}
                                />
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <Area
                                    type="monotone"
                                    dataKey="count"
                                    stroke="#6366f1"
                                    fillOpacity={1}
                                    fill="url(#colorCount)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Top Categories */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="glass-card p-6 rounded-2xl"
                >
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-primary-600" />
                        Top Categories
                    </h2>
                    <div className="h-64 flex items-center">
                        <ResponsiveContainer width="50%" height="100%">
                            <PieChart>
                                <Pie
                                    data={metrics?.top_categories || []}
                                    dataKey="interactions"
                                    nameKey="category"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={40}
                                    outerRadius={80}
                                >
                                    {(metrics?.top_categories || []).map((_, index) => (
                                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex-1 space-y-2">
                            {(metrics?.top_categories || []).slice(0, 5).map((cat, i) => (
                                <div key={cat.category} className="flex items-center gap-2">
                                    <div
                                        className="w-3 h-3 rounded-full"
                                        style={{ backgroundColor: COLORS[i % COLORS.length] }}
                                    />
                                    <span className="text-sm flex-1">{cat.category}</span>
                                    <span className="text-sm text-surface-500">{cat.interactions}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {performanceCards.map((card, i) => (
                    <motion.div
                        key={card.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 + i * 0.1 }}
                        className="glass-card p-6 rounded-2xl flex items-center gap-4"
                    >
                        <div className={`${card.color}`}>
                            <card.icon className="w-10 h-10" />
                        </div>
                        <div>
                            <p className="text-3xl font-bold">{isLoading ? '...' : card.value}</p>
                            <p className="text-sm text-surface-500">{card.label}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* A/B Testing Panel */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="glass-card p-6 rounded-2xl"
            >
                <h2 className="text-lg font-semibold mb-4">A/B Tests</h2>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-sm text-surface-500 border-b border-surface-200 dark:border-surface-700">
                                <th className="pb-3 font-medium">Test Name</th>
                                <th className="pb-3 font-medium">Status</th>
                                <th className="pb-3 font-medium">Control CTR</th>
                                <th className="pb-3 font-medium">Treatment CTR</th>
                                <th className="pb-3 font-medium">Lift</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="border-b border-surface-100 dark:border-surface-800">
                                <td className="py-4 font-medium">Recommendation Algorithm v2</td>
                                <td className="py-4"><span className="badge badge-success">Running</span></td>
                                <td className="py-4">3.2%</td>
                                <td className="py-4">3.8%</td>
                                <td className="py-4 text-emerald-500 font-medium">+18.7%</td>
                            </tr>
                            <tr>
                                <td className="py-4 font-medium">New Product Card Design</td>
                                <td className="py-4"><span className="badge badge-primary">Scheduled</span></td>
                                <td className="py-4">-</td>
                                <td className="py-4">-</td>
                                <td className="py-4">-</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    )
}
