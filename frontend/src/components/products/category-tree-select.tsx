"use client"

import { useState, useEffect, useCallback } from "react"
import { ChevronRight, Folder, FolderOpen, Check } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"

// ===== TYPES =====

interface Category {
    _id: string
    name: string
    parent_id?: string
    children?: Category[]
}

interface CategoryTreeSelectProps {
    value?: string
    onValueChange: (value: string) => void
    placeholder?: string
    className?: string
}

// ===== CONSTANTS =====
const INDENT = 32
const LINE_COLOR = "#93C5FD"
const STROKE_WIDTH = 1
const ROW_HEIGHT = 40

// ===== TREE ITEM =====

function CategoryTreeItem({
    category,
    level,
    isLast,
    parentLines,
    selectedId,
    expandedIds,
    onSelect,
    onToggle,
}: {
    category: Category
    level: number
    isLast: boolean
    parentLines: boolean[]
    selectedId?: string
    expandedIds: Set<string>
    onSelect: (id: string, name: string) => void
    onToggle: (id: string) => void
}) {
    const hasChildren = category.children && category.children.length > 0
    const isExpanded = expandedIds.has(category._id)
    const isSelected = selectedId === category._id
    const childParentLines = [...parentLines, !isLast]
    const hIndent = INDENT / 2

    return (
        <div className="relative">
            {/* SVG Lines */}
            {level > 0 && (
                <svg
                    className="absolute top-0 left-0 pointer-events-none overflow-visible"
                    style={{ width: level * INDENT + INDENT, height: ROW_HEIGHT }}
                >
                    {/* Parent continuation lines */}
                    {parentLines.map((needsLine, idx) =>
                        needsLine && (idx + 1) < level && (
                            <line
                                key={idx}
                                x1={(idx + 1) * INDENT - hIndent}
                                y1={0}
                                x2={(idx + 1) * INDENT - hIndent}
                                y2={ROW_HEIGHT}
                                stroke={LINE_COLOR}
                                strokeWidth={STROKE_WIDTH}
                            />
                        )
                    )}

                    {/* Current branch curve */}
                    <path
                        d={`
                            M ${level * INDENT - hIndent} 0
                            L ${level * INDENT - hIndent} ${ROW_HEIGHT / 2 - 8}
                            Q ${level * INDENT - hIndent} ${ROW_HEIGHT / 2}, ${level * INDENT - hIndent + 8} ${ROW_HEIGHT / 2}
                            L ${level * INDENT - 6} ${ROW_HEIGHT / 2}
                        `}
                        fill="none"
                        stroke={LINE_COLOR}
                        strokeWidth={STROKE_WIDTH}
                        strokeLinecap="round"
                    />

                    {/* Continue line if not last */}
                    {!isLast && (
                        <line
                            x1={level * INDENT - hIndent}
                            y1={ROW_HEIGHT / 2}
                            x2={level * INDENT - hIndent}
                            y2={ROW_HEIGHT}
                            stroke={LINE_COLOR}
                            strokeWidth={STROKE_WIDTH}
                        />
                    )}
                </svg>
            )}

            {/* Row */}
            <div
                className={cn(
                    "flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-all",
                    "hover:bg-blue-50",
                    isSelected && "bg-blue-100 text-blue-700"
                )}
                style={{ paddingLeft: level * INDENT }}
                onClick={() => onSelect(category._id, category.name)}
            >
                {/* Expand/Collapse */}
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation()
                        if (hasChildren) onToggle(category._id)
                    }}
                    className={cn(
                        "p-0.5 rounded transition-all relative z-10",
                        hasChildren ? "hover:bg-blue-100" : "invisible"
                    )}
                >
                    <motion.div
                        animate={{ rotate: isExpanded ? 90 : 0 }}
                        transition={{ duration: 0.15 }}
                    >
                        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                    </motion.div>
                </button>

                {/* Icon */}
                <div className="w-5 h-5 rounded-md bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-sm">
                    {isExpanded ? (
                        <FolderOpen className="h-3 w-3 text-white" />
                    ) : (
                        <Folder className="h-3 w-3 text-white" />
                    )}
                </div>

                {/* Name */}
                <span className={cn(
                    "text-sm flex-1 truncate",
                    isSelected ? "font-medium text-blue-700" : "text-slate-700"
                )}>
                    {category.name}
                </span>

                {/* Selected Check */}
                {isSelected && (
                    <Check className="h-4 w-4 text-blue-600" />
                )}
            </div>

            {/* Children */}
            <AnimatePresence>
                {isExpanded && hasChildren && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.15 }}
                        className="overflow-hidden"
                    >
                        {category.children!.map((child, idx) => (
                            <CategoryTreeItem
                                key={child._id}
                                category={child}
                                level={level + 1}
                                isLast={idx === category.children!.length - 1}
                                parentLines={childParentLines}
                                selectedId={selectedId}
                                expandedIds={expandedIds}
                                onSelect={onSelect}
                                onToggle={onToggle}
                            />
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

// ===== MAIN COMPONENT =====

export function CategoryTreeSelect({
    value,
    onValueChange,
    placeholder = "Select Category",
    className,
}: CategoryTreeSelectProps) {
    const [open, setOpen] = useState(false)
    const [categories, setCategories] = useState<Category[]>([])
    const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
    const [selectedName, setSelectedName] = useState<string>("")
    const [loading, setLoading] = useState(false)

    // Build tree from flat list
    const buildTree = useCallback((flatCategories: Category[]): Category[] => {
        const map = new Map<string, Category>()
        flatCategories.forEach(c => map.set(c._id, { ...c, children: [] }))

        const roots: Category[] = []
        map.forEach((node) => {
            if (node.parent_id && map.has(node.parent_id)) {
                map.get(node.parent_id)!.children!.push(node)
            } else {
                roots.push(node)
            }
        })

        return roots
    }, [])

    // Find category name by ID
    const findCategoryName = useCallback((id: string, cats: Category[]): string => {
        for (const cat of cats) {
            if (cat._id === id) return cat.name
            if (cat.children) {
                const found = findCategoryName(id, cat.children)
                if (found) return found
            }
        }
        return ""
    }, [])

    // Fetch categories
    useEffect(() => {
        if (open && categories.length === 0) {
            setLoading(true)
            fetch("http://localhost:8000/categories/")
                .then(res => res.json())
                .then(data => {
                    const tree = buildTree(data)
                    setCategories(tree)
                    // Auto-expand to selected
                    if (value) {
                        setSelectedName(findCategoryName(value, tree))
                    }
                })
                .catch(console.error)
                .finally(() => setLoading(false))
        }
    }, [open, categories.length, buildTree, value, findCategoryName])

    // Update selected name when value or categories change
    useEffect(() => {
        if (value && categories.length > 0) {
            setSelectedName(findCategoryName(value, categories))
        }
    }, [value, categories, findCategoryName])

    const handleToggle = (id: string) => {
        setExpandedIds(prev => {
            const next = new Set(prev)
            if (next.has(id)) {
                next.delete(id)
            } else {
                next.add(id)
            }
            return next
        })
    }

    const handleSelect = (id: string, name: string) => {
        onValueChange(id)
        setSelectedName(name)
        setOpen(false)
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className={cn(
                        "w-full justify-between rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-left font-normal",
                        !value && "text-slate-500",
                        className
                    )}
                >
                    <div className="flex items-center gap-2 truncate">
                        {value && (
                            <div className="w-5 h-5 rounded-md bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-sm flex-shrink-0">
                                <Folder className="h-3 w-3 text-white" />
                            </div>
                        )}
                        <span className="truncate">
                            {selectedName || placeholder}
                        </span>
                    </div>
                    <ChevronRight className={cn(
                        "h-4 w-4 shrink-0 opacity-50 transition-transform",
                        open && "rotate-90"
                    )} />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                className="w-[320px] p-2 max-h-[300px] overflow-y-auto"
                align="start"
            >
                {loading ? (
                    <div className="flex items-center justify-center py-6">
                        <div className="h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : categories.length === 0 ? (
                    <div className="text-center py-6 text-sm text-slate-500">
                        No categories found
                    </div>
                ) : (
                    <div className="space-y-0.5">
                        {categories.map((cat, idx) => (
                            <CategoryTreeItem
                                key={cat._id}
                                category={cat}
                                level={0}
                                isLast={idx === categories.length - 1}
                                parentLines={[]}
                                selectedId={value}
                                expandedIds={expandedIds}
                                onSelect={handleSelect}
                                onToggle={handleToggle}
                            />
                        ))}
                    </div>
                )}
            </PopoverContent>
        </Popover>
    )
}
