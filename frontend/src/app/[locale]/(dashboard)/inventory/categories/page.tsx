"use client"

import { useState, useEffect } from "react"
import { CatalogTree } from "@/components/inventory/catalog-tree"
import { ChevronRight } from "lucide-react"
import { motion } from "framer-motion"
import { useTranslations } from "next-intl"
import { API_BASE_URL } from "@/lib/api-config";

export default function CategoriesPage() {
    const t = useTranslations('Inventory.categories')
    const tCommon = useTranslations('Inventory.common')
    const [categories, setCategories] = useState<any[]>([])
    const [products, setProducts] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers: HeadersInit = token ? { 'Authorization': `Bearer ${token}` } : {};
            const [catRes, prodRes] = await Promise.all([
                fetch(API_BASE_URL + "/categories/", { headers }),
                fetch(API_BASE_URL + "/products/", { headers })
            ])
            const [catData, prodData] = await Promise.all([
                catRes.json(),
                prodRes.json()
            ])
            setCategories(Array.isArray(catData) ? catData : [])
            setProducts(Array.isArray(prodData) ? prodData : [])
        } catch (error) {
            console.error(error)
            setCategories([])
            setProducts([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    return (
        <div className="flex-1 min-h-screen" style={{ backgroundColor: '#F9FAFB', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <div className="max-w-7xl mx-auto px-6 py-8">

                {/* Breadcrumb */}
                <nav className="flex items-center gap-1.5 text-sm mb-2 animate-slide-up" aria-label="Breadcrumb">
                    <span className="text-slate-400">{tCommon('dashboard')}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
                    <span className="text-slate-400">{tCommon('inventory')}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
                    <span className="text-slate-600 font-medium">{t('title')}</span>
                </nav>

                {/* Header */}
                <header className="mb-8 animate-slide-up" style={{ animationDelay: '50ms' }}>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t('title')}</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        {t('subtitle')}
                    </p>
                </header>

                {/* Catalog Tree */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    {loading ? (
                        <div className="bg-white rounded-xl border border-slate-200 p-12 shadow-sm">
                            <div className="flex flex-col items-center justify-center">
                                <div className="h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
                                <span className="text-sm text-slate-500">{t('loading')}</span>
                            </div>
                        </div>
                    ) : (
                        <CatalogTree
                            categories={categories}
                            products={products}
                            onRefresh={fetchData}
                        />
                    )}
                </motion.div>

                {/* Keyboard Shortcuts */}
                <div className="mt-6 flex items-center justify-center gap-6 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                        <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-slate-500 font-mono shadow-sm">Enter</kbd>
                        {t('shortcuts.save')}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-slate-500 font-mono shadow-sm">Esc</kbd>
                        {t('shortcuts.cancel')}
                    </span>
                    <span className="flex items-center gap-1.5">
                        <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-slate-500 font-mono shadow-sm">Drag</kbd>
                        {t('shortcuts.reorder')}
                    </span>
                </div>
            </div>
        </div>
    )
}
