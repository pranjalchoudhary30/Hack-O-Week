import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Camera, Upload, X, Loader2, Search, Image } from 'lucide-react'
import { visualSearch } from '../services/api'
import ProductCard from '../components/ProductCard'

export default function VisualSearchPage() {
    const [selectedImage, setSelectedImage] = useState(null)
    const [imagePreview, setImagePreview] = useState(null)
    const [isSearching, setIsSearching] = useState(false)
    const [results, setResults] = useState(null)
    const fileInputRef = useRef(null)

    const handleFileSelect = (e) => {
        const file = e.target.files[0]
        if (file) {
            setSelectedImage(file)
            const reader = new FileReader()
            reader.onloadend = () => {
                setImagePreview(reader.result)
            }
            reader.readAsDataURL(file)
        }
    }

    const handleSearch = async () => {
        if (!imagePreview) return

        setIsSearching(true)
        setResults(null)

        try {
            // Extract base64 data
            const base64 = imagePreview.split(',')[1]
            const response = await visualSearch(base64, 12)
            setResults(response)
        } catch (error) {
            console.error('Visual search failed:', error)
        } finally {
            setIsSearching(false)
        }
    }

    const clearImage = () => {
        setSelectedImage(null)
        setImagePreview(null)
        setResults(null)
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
            {/* Header */}
            <div className="text-center mb-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mx-auto mb-6 shadow-glow">
                        <Camera className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">
                        Visual Search
                    </h1>
                    <p className="text-surface-500 max-w-lg mx-auto">
                        Upload an image of any product and we'll find visually similar items in our catalog
                    </p>
                </motion.div>
            </div>

            {/* Upload Area */}
            {!imagePreview ? (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-xl mx-auto"
                >
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className="glass-card p-12 rounded-3xl border-2 border-dashed border-surface-300 dark:border-surface-700 hover:border-primary-500 dark:hover:border-primary-500 cursor-pointer transition-colors text-center group"
                    >
                        <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center mx-auto mb-6 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/50 transition-colors">
                            <Upload className="w-8 h-8 text-surface-400 group-hover:text-primary-600" />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">Upload an image</h3>
                        <p className="text-surface-500 mb-4">
                            Drag and drop or click to select
                        </p>
                        <p className="text-xs text-surface-400">
                            Supports JPG, PNG, WebP up to 10MB
                        </p>
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                </motion.div>
            ) : (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="max-w-xl mx-auto mb-12"
                >
                    <div className="glass-card p-4 rounded-3xl">
                        <div className="relative aspect-square rounded-2xl overflow-hidden bg-surface-100 dark:bg-surface-800">
                            <img
                                src={imagePreview}
                                alt="Selected"
                                className="w-full h-full object-contain"
                            />
                            <button
                                onClick={clearImage}
                                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="mt-4 flex gap-4">
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="btn-secondary flex-1"
                            >
                                <Image className="w-4 h-4 mr-2" />
                                Change Image
                            </button>
                            <button
                                onClick={handleSearch}
                                disabled={isSearching}
                                className="btn-primary flex-1 flex items-center justify-center"
                            >
                                {isSearching ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        <Search className="w-4 h-4 mr-2" />
                                        Search
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                </motion.div>
            )}

            {/* Results */}
            {isSearching && (
                <div className="text-center py-12">
                    <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary-600 mb-4" />
                    <p className="text-surface-500">Analyzing image and finding similar products...</p>
                </div>
            )}

            {results && results.products && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-display font-bold">
                            Similar Products
                        </h2>
                        <span className="text-surface-500">
                            {results.products.length} products found
                        </span>
                    </div>

                    {results.products.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                            {results.products.map((product, i) => (
                                <ProductCard key={product.id} product={product} index={i} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 glass-card rounded-2xl">
                            <p className="text-surface-500">No similar products found. Try uploading a different image.</p>
                        </div>
                    )}
                </motion.div>
            )}
        </div>
    )
}
