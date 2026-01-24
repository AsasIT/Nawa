"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronRight, ChevronDown, Edit, Trash2, Plus, Folder, FolderOpen } from "lucide-react"
import { CategoryDialog } from "./category-dialog"
import { cn } from "@/lib/utils"

interface Category {
    _id: string;
    name: string;
    parent_id?: string;
    description?: string;
    children?: Category[];
}

interface CategoryTreeProps {
    categories: Category[];
    onRefresh: () => void;
}

export function CategoryTree({ categories, onRefresh }: CategoryTreeProps) {
    const [expanded, setExpanded] = useState<Record<string, boolean>>({})
    const [dialogOpen, setDialogOpen] = useState(false)
    const [editingCategory, setEditingCategory] = useState<Category | undefined>(undefined)
    const [parentForNew, setParentForNew] = useState<Category | undefined>(undefined)

    // Build Tree
    const categoryMap = new Map<string, Category>()
    categories.forEach(c => categoryMap.set(c._id, { ...c, children: [] }))

    const roots: Category[] = []
    categoryMap.forEach(node => {
        if (node.parent_id && categoryMap.has(node.parent_id)) {
            categoryMap.get(node.parent_id)!.children!.push(node)
        } else {
            roots.push(node)
        }
    })

    const toggleExpand = (id: string) => {
        setExpanded(prev => ({ ...prev, [id]: !prev[id] }))
    }

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure? This will delete the category.")) return;
        try {
            await fetch(`http://localhost:8000/categories/${id}`, { method: "DELETE" })
            onRefresh()
        } catch (error) {
            console.error(error)
        }
    }

    const CategoryNode = ({ node, level }: { node: Category, level: number }) => {
        const hasChildren = node.children && node.children.length > 0;
        const isExpanded = expanded[node._id];

        // Auto-expand if we have just created something or general UX
        // For now manual toggle.

        return (
            <div className="select-none">
                <div
                    className={cn(
                        "flex items-center p-2 hover:bg-slate-100 rounded-md group transition-colors",
                        level > 0 && "ml-6 border-l border-slate-200"
                    )}
                >
                    <button
                        onClick={() => toggleExpand(node._id)}
                        className={cn("mr-2 p-1 rounded-sm hover:bg-slate-200", !hasChildren && "invisible")}
                    >
                        {isExpanded ? <ChevronDown className="h-4 w-4 text-slate-500" /> : <ChevronRight className="h-4 w-4 text-slate-500" />}
                    </button>

                    <div className="mr-2">
                        {isExpanded || !hasChildren ? <FolderOpen className="h-4 w-4 text-blue-500" /> : <Folder className="h-4 w-4 text-blue-500" />}
                    </div>

                    <span className="font-medium text-sm flex-1">{node.name}</span>

                    <div className="opacity-0 group-hover:opacity-100 flex items-center space-x-1 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setParentForNew(node); setEditingCategory(undefined); setDialogOpen(true); }} title="Add Subcategory">
                            <Plus className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setEditingCategory(node); setParentForNew(undefined); setDialogOpen(true); }} title="Edit">
                            <Edit className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => handleDelete(node._id)} title="Delete">
                            <Trash2 className="h-3 w-3" />
                        </Button>
                    </div>
                </div>

                {isExpanded && hasChildren && (
                    <div className="ml-2">
                        {node.children!.map(child => (
                            <CategoryNode key={child._id} node={child} level={level + 1} />
                        ))}
                    </div>
                )}
            </div>
        )
    }

    return (
        <div>
            <div className="flex justify-end mb-4">
                <Button onClick={() => { setEditingCategory(undefined); setParentForNew(undefined); setDialogOpen(true); }}>
                    <Plus className="mr-2 h-4 w-4" /> Add Root Category
                </Button>
            </div>

            <div className="border rounded-lg bg-white p-4 min-h-[300px]">
                {roots.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                        No categories found. Start by adding one.
                    </div>
                ) : (
                    <div className="space-y-1">
                        {roots.map(root => (
                            <CategoryNode key={root._id} node={root} level={0} />
                        ))}
                    </div>
                )}
            </div>

            <CategoryDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                category={editingCategory}
                parent={parentForNew}
                categories={categories}
                onSave={onRefresh}
            />
        </div>
    )
}
