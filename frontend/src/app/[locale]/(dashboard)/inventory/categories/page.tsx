"use client"

import { useState, useEffect } from "react"
import { CategoryTree } from "@/components/inventory/category-tree"

export default function CategoriesPage() {
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)

    const fetchCategories = async () => {
        try {
            const res = await fetch("http://localhost:8000/categories/")
            const data = await res.json()
            setCategories(data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchCategories()
    }, [])

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Categories</h2>
            </div>

            {loading ? (
                <div>Loading...</div>
            ) : (
                <CategoryTree categories={categories} onRefresh={fetchCategories} />
            )}
        </div>
    )
}
