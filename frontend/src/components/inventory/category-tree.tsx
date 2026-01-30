"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ChevronRight, Plus, Edit2, Trash2, Folder, FolderOpen, GripVertical, Check, X } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { API_BASE_URL } from "@/lib/api-config";

interface Category {
    _id: string
    name: string
    parent_id?: string
    description?: string
    children?: Category[]
}

interface CategoryTreeProps {
    categories: Category[]
    onRefresh: () => void
}

// Recursive Tree Item Component
function CategoryTreeItem({
    node,
    level,
    expanded,
    onToggle,
    onAddChild,
    onEdit,
    onDelete,
}: {
    node: Category
    level: number
    expanded: Record<string, boolean>
    onToggle: (id: string) => void
    onAddChild: (parentId: string, name: string) => Promise<void>
    onEdit: (cat: Category) => void
    onDelete: (id: string) => void
}) {
    const [isAddingChild, setIsAddingChild] = useState(false)
    const [newChildName, setNewChildName] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)
    const hasChildren = node.children && node.children.length > 0
    const isExpanded = expanded[node._id]

    useEffect(() => {
        if (isAddingChild && inputRef.current) {
            inputRef.current.focus()
        }
    }, [isAddingChild])

    const handleAddChild = async () => {
        if (!newChildName.trim()) return
        setIsSubmitting(true)
        await onAddChild(node._id, newChildName.trim())
        setNewChildName("")
        setIsAddingChild(false)
        setIsSubmitting(false)
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            handleAddChild()
        } else if (e.key === "Escape") {
            setIsAddingChild(false)
            setNewChildName("")
        }
    }

    return (
        <div className="select-none">
            {/* Main Row */}
            <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                    "group flex items-center py-2.5 px-3 rounded-lg transition-all duration-200",
                    "hover:bg-[#F0F7FF] hover:shadow-[0_0_0_1px_rgba(59,130,246,0.2)]",
                    level > 0 && "relative"
                )}
                style={{ marginLeft: level * 24 }}
            >
                {/* L-shaped connecting line for children */}
                {level > 0 && (
                    <div className="absolute left-0 top-0 bottom-1/2">
                        <div
                            className="absolute border-l border-slate-200"
                            style={{ left: -12, top: -12, height: 'calc(50% + 12px)' }}
                        />
                        <div
                            className="absolute border-t border-slate-200"
                            style={{ left: -12, top: '50%', width: 12, transform: 'translateY(-50%)' }}
                        />
                    </div>
                )}

                {/* Drag Handle */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity cursor-grab mr-2">
                    <GripVertical className="h-4 w-4 text-slate-300" />
                </div>

                {/* Expand/Collapse Chevron */}
                <button
                    onClick={() => hasChildren && onToggle(node._id)}
                    className={cn(
                        "p-1 rounded-md hover:bg-slate-100 transition-all mr-2",
                        !hasChildren && "invisible"
                    )}
                >
                    <motion.div
                        animate={{ rotate: isExpanded ? 90 : 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                    </motion.div>
                </button>

                {/* Folder Icon */}
                <div className={cn(
                    "p-1.5 rounded-lg mr-3 transition-colors",
                    isExpanded ? "bg-blue-100" : "bg-slate-100"
                )}>
                    {isExpanded ? (
                        <FolderOpen className="h-4 w-4 text-blue-500" />
                    ) : (
                        <Folder className="h-4 w-4 text-slate-500" />
                    )}
                </div>

                {/* Category Name */}
                <span className={cn(
                    "flex-1 text-sm transition-colors",
                    level === 0 ? "font-semibold text-slate-900" : "font-medium text-slate-700"
                )}>
                    {node.name}
                </span>

                {/* Hover Action Bar */}
                <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 rounded-md hover:bg-blue-50 hover:text-blue-600"
                        onClick={() => { setIsAddingChild(true); if (!isExpanded) onToggle(node._id); }}
                        title="Add Child"
                    >
                        <Plus className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 rounded-md hover:bg-slate-100"
                        onClick={() => onEdit(node)}
                        title="Edit"
                    >
                        <Edit2 className="h-3.5 w-3.5 text-slate-500" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 rounded-md hover:bg-red-50 hover:text-red-600"
                        onClick={() => onDelete(node._id)}
                        title="Delete"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                </div>
            </motion.div>

            {/* Inline Add Child Ghost Row */}
            <AnimatePresence>
                {isAddingChild && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                        style={{ marginLeft: (level + 1) * 24 }}
                    >
                        <div className="flex items-center py-2 px-3 gap-2">
                            {/* Connecting line for ghost row */}
                            <div className="relative">
                                <div
                                    className="absolute border-l border-slate-200"
                                    style={{ left: -12, top: -20, height: 20 }}
                                />
                                <div
                                    className="absolute border-t border-slate-200"
                                    style={{ left: -12, top: 0, width: 12 }}
                                />
                            </div>
                            <div className="p-1.5 rounded-lg bg-blue-50">
                                <Folder className="h-4 w-4 text-blue-400" />
                            </div>
                            <Input
                                ref={inputRef}
                                value={newChildName}
                                onChange={(e) => setNewChildName(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="New subcategory name..."
                                className="h-8 flex-1 text-sm border-blue-200 focus:border-blue-400 focus:ring-blue-100"
                                disabled={isSubmitting}
                            />
                            <Button
                                size="icon"
                                className="h-7 w-7 bg-blue-500 hover:bg-blue-600"
                                onClick={handleAddChild}
                                disabled={!newChildName.trim() || isSubmitting}
                            >
                                <Check className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 hover:bg-slate-100"
                                onClick={() => { setIsAddingChild(false); setNewChildName(""); }}
                            >
                                <X className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Render Children Recursively */}
            <AnimatePresence>
                {isExpanded && hasChildren && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                    >
                        {/* Vertical connecting line for expanded children */}
                        <div className="relative">
                            {node.children!.map((child, index) => (
                                <div key={child._id} className="relative">
                                    {/* Extended vertical line */}
                                    {index < node.children!.length - 1 && (
                                        <div
                                            className="absolute border-l border-slate-200"
                                            style={{
                                                left: (level + 1) * 24 + 12,
                                                top: 0,
                                                bottom: 0
                                            }}
                                        />
                                    )}
                                    <CategoryTreeItem
                                        node={child}
                                        level={level + 1}
                                        expanded={expanded}
                                        onToggle={onToggle}
                                        onAddChild={onAddChild}
                                        onEdit={onEdit}
                                        onDelete={onDelete}
                                    />
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

// Main Tree Component
export function CategoryTree({ categories, onRefresh }: CategoryTreeProps) {
    const [expanded, setExpanded] = useState<Record<string, boolean>>({})
    const [isAddingRoot, setIsAddingRoot] = useState(false)
    const [newRootName, setNewRootName] = useState("")
    const [editingCategory, setEditingCategory] = useState<Category | null>(null)
    const rootInputRef = useRef<HTMLInputElement>(null)

    // Build tree structure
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

    const expandAll = () => {
        const allExpanded: Record<string, boolean> = {}
        categories.forEach(c => { allExpanded[c._id] = true })
        setExpanded(allExpanded)
    }

    const collapseAll = () => {
        setExpanded({})
    }

    const handleAddChild = async (parentId: string, name: string) => {
        await fetch(API_BASE_URL + "/categories/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, parent_id: parentId })
        })
        // Auto-expand parent
        setExpanded(prev => ({ ...prev, [parentId]: true }))
        onRefresh()
    }

    const handleAddRoot = async () => {
        if (!newRootName.trim()) return
        await fetch(API_BASE_URL + "/categories/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: newRootName.trim() })
        })
        setNewRootName("")
        setIsAddingRoot(false)
        onRefresh()
    }

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this category? All children will also be deleted.")) return
        await fetch(`${API_BASE_URL}/categories/${id}`, { method: "DELETE" })
        onRefresh()
    }

    const handleEdit = (cat: Category) => {
        const newName = prompt("Edit category name:", cat.name)
        if (newName && newName !== cat.name) {
            fetch(`${API_BASE_URL}/categories/${cat._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: newName })
            }).then(() => onRefresh())
        }
    }

    useEffect(() => {
        if (isAddingRoot && rootInputRef.current) {
            rootInputRef.current.focus()
        }
    }, [isAddingRoot])

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-600">
                        {categories.length} categories
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={expandAll}
                        className="text-xs text-slate-500 hover:text-slate-700"
                    >
                        Expand All
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={collapseAll}
                        className="text-xs text-slate-500 hover:text-slate-700"
                    >
                        Collapse All
                    </Button>
                </div>
            </div>

            {/* Tree Content */}
            <div className="p-4 min-h-[300px]">
                {roots.length === 0 && !isAddingRoot ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="p-4 rounded-full bg-slate-100 mb-4">
                            <Folder className="h-8 w-8 text-slate-400" />
                        </div>
                        <p className="text-sm font-medium text-slate-600 mb-1">No categories yet</p>
                        <p className="text-xs text-slate-400 mb-4">Create your first category to organize products</p>
                        <Button onClick={() => setIsAddingRoot(true)} className="gap-2">
                            <Plus className="h-4 w-4" /> Add Category
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-1">
                        {roots.map(root => (
                            <CategoryTreeItem
                                key={root._id}
                                node={root}
                                level={0}
                                expanded={expanded}
                                onToggle={toggleExpand}
                                onAddChild={handleAddChild}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        ))}

                        {/* Add Root Category Ghost Row */}
                        <AnimatePresence>
                            {isAddingRoot && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="flex items-center py-2 px-3 gap-2"
                                >
                                    <div className="p-1.5 rounded-lg bg-blue-50">
                                        <Folder className="h-4 w-4 text-blue-400" />
                                    </div>
                                    <Input
                                        ref={rootInputRef}
                                        value={newRootName}
                                        onChange={(e) => setNewRootName(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") handleAddRoot()
                                            if (e.key === "Escape") { setIsAddingRoot(false); setNewRootName(""); }
                                        }}
                                        placeholder="New category name..."
                                        className="h-8 flex-1 text-sm border-blue-200 focus:border-blue-400 focus:ring-blue-100"
                                    />
                                    <Button
                                        size="icon"
                                        className="h-7 w-7 bg-blue-500 hover:bg-blue-600"
                                        onClick={handleAddRoot}
                                        disabled={!newRootName.trim()}
                                    >
                                        <Check className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7 hover:bg-slate-100"
                                        onClick={() => { setIsAddingRoot(false); setNewRootName(""); }}
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </Button>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Add Root Button */}
                        {!isAddingRoot && roots.length > 0 && (
                            <button
                                onClick={() => setIsAddingRoot(true)}
                                className="flex items-center gap-2 py-2 px-3 text-sm text-slate-400 hover:text-blue-500 transition-colors rounded-lg hover:bg-blue-50/50"
                            >
                                <Plus className="h-4 w-4" />
                                Add category
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
