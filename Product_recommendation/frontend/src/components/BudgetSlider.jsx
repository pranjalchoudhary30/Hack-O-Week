import { motion } from 'framer-motion'

export default function BudgetSlider({ min, max, value, onChange }) {
    const formatPrice = (price) => {
        if (price >= 100000) {
            return `₹${(price / 100000).toFixed(1)}L`
        } else if (price >= 1000) {
            return `₹${(price / 1000).toFixed(0)}K`
        }
        return `₹${price}`
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-surface-600 dark:text-surface-400">
                    Budget Range
                </span>
                <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                    {formatPrice(value[0])} - {formatPrice(value[1])}
                </span>
            </div>

            <div className="relative pt-2">
                {/* Track */}
                <div className="h-2 bg-surface-200 dark:bg-surface-700 rounded-full">
                    <motion.div
                        className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full"
                        style={{
                            marginLeft: `${((value[0] - min) / (max - min)) * 100}%`,
                            width: `${((value[1] - value[0]) / (max - min)) * 100}%`
                        }}
                    />
                </div>

                {/* Min slider */}
                <input
                    type="range"
                    min={min}
                    max={max}
                    value={value[0]}
                    onChange={(e) => {
                        const newMin = Math.min(Number(e.target.value), value[1] - 1000)
                        onChange([newMin, value[1]])
                    }}
                    className="absolute top-0 w-full h-6 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto"
                />

                {/* Max slider */}
                <input
                    type="range"
                    min={min}
                    max={max}
                    value={value[1]}
                    onChange={(e) => {
                        const newMax = Math.max(Number(e.target.value), value[0] + 1000)
                        onChange([value[0], newMax])
                    }}
                    className="absolute top-0 w-full h-6 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto"
                />
            </div>

            {/* Quick Presets */}
            <div className="flex gap-2 flex-wrap">
                {[
                    { label: 'Under ₹5K', range: [0, 5000] },
                    { label: '₹5K - ₹20K', range: [5000, 20000] },
                    { label: '₹20K - ₹50K', range: [20000, 50000] },
                    { label: '₹50K+', range: [50000, max] },
                ].map(({ label, range }) => (
                    <button
                        key={label}
                        onClick={() => onChange(range)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors ${value[0] === range[0] && value[1] === range[1]
                                ? 'bg-primary-600 text-white'
                                : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700'
                            }`}
                    >
                        {label}
                    </button>
                ))}
            </div>
        </div>
    )
}
