"use client"

import { useState, useEffect, useCallback, useRef, useMemo } from "react"
import { ChevronRight, Folder, FolderOpen, Check, Search, X } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { API_BASE_URL } from "@/lib/api-config";

// ============================================================================
// TYPES
// ============================================================================

interface Category {
    _id: string
    name: string
    parent_id?: string
    children?: Category[]
}

interface CategoryTreeSelectProps {
    value?: string
    onValueChange: (value: string) => void
    onPathChange?: (path: string[]) => void
    placeholder?: string
    className?: string
}

// ============================================================================
// CONSTANTS - Elite Design System
// ============================================================================

const INDENT = 24                    // Reduced for tighter hierarchy
const LINE_COLOR = "#3b82f6"         // Electric Blue
const STROKE_WIDTH = 1.5
const ROW_HEIGHT = 44                // Increased for breathing room
const ICON_SIZE = 14                 // Micro icons

// ============================================================================
// UTILITY: Check if category matches search
// ============================================================================

function categoryMatchesSearch(category: Category, query: string): boolean {
    const q = query.toLowerCase().trim()
    if (!q) return true

    if (category.name.toLowerCase().includes(q)) return true

    if (category.children) {
        return category.children.some(child => categoryMatchesSearch(child, q))
    }

    return false
}

function getMatchingCategoryIds(categories: Category[], query: string): Set<string> {
    const matches = new Set<string>()

    function traverse(cat: Category, ancestorIds: string[]) {
        const q = query.toLowerCase().trim()
        const nameMatches = cat.name.toLowerCase().includes(q)

        let childMatches = false
        if (cat.children) {
            for (const child of cat.children) {
                if (traverse(child, [...ancestorIds, cat._id])) {
                    childMatches = true
                }
            }
        }

        if (nameMatches || childMatches) {
            matches.add(cat._id)
            ancestorIds.forEach(id => matches.add(id))
            return true
        }

        return false
    }

    categories.forEach(cat => traverse(cat, []))
    return matches
}

// ============================================================================
// TREE ITEM COMPONENT - Elite Design
// ============================================================================

function CategoryTreeItem({
    category,
    level,
    isLast,
    parentLines,
    selectedId,
    expandedIds,
    onSelect,
    onToggle,
    searchQuery,
    matchingIds,
    focusedId,
}: {
    category: Category
    level: number
    isLast: boolean
    parentLines: boolean[]
    selectedId?: string
    expandedIds: Set<string>
    onSelect: (id: string, name: string) => void
    onToggle: (id: string) => void
    searchQuery: string
    matchingIds: Set<string>
    focusedId?: string
}) {
    const hasChildren = category.children && category.children.length > 0
    const isExpanded = expandedIds.has(category._id)
    const isSelected = selectedId === category._id
    const isFocused = focusedId === category._id
    const childParentLines = [...parentLines, !isLast]
    const hIndent = INDENT / 2

    // Dim non-matching items during search
    const isMatch = matchingIds.size === 0 || matchingIds.has(category._id)
    const directMatch = searchQuery && category.name.toLowerCase().includes(searchQuery.toLowerCase())

    // Highlight matching text
    const renderName = () => {
        if (!searchQuery || !directMatch) {
            return category.name
        }

        const idx = category.name.toLowerCase().indexOf(searchQuery.toLowerCase())
        if (idx === -1) return category.name

        return (
            <>
                {category.name.slice(0, idx)}
                <span className="text-blue-600 font-semibold bg-blue-100/50 px-0.5 rounded">
                    {category.name.slice(idx, idx + searchQuery.length)}
                </span>
                {category.name.slice(idx + searchQuery.length)}
            </>
        )
    }

    return (
        <div
            className={cn(
                "relative transition-opacity duration-150",
                !isMatch && "opacity-30"
            )}
            data-category-id={category._id}
        >
            {/* SVG Lines - Electric Blue Neon */}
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
                                opacity={0.4}
                            />
                        )
                    )}

                    {/* Current branch curve - anchored to icon center */}
                    <path
                        d={`
                            M ${level * INDENT - hIndent} 0
                            L ${level * INDENT - hIndent} ${ROW_HEIGHT / 2 - 6}
                            Q ${level * INDENT - hIndent} ${ROW_HEIGHT / 2}, ${level * INDENT - hIndent + 6} ${ROW_HEIGHT / 2}
                            L ${level * INDENT - 4} ${ROW_HEIGHT / 2}
                        `}
                        fill="none"
                        stroke={LINE_COLOR}
                        strokeWidth={STROKE_WIDTH}
                        strokeLinecap="round"
                        opacity={0.6}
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
                            opacity={0.4}
                        />
                    )}
                </svg>
            )}

            {/* Clickable Row - Full width */}
            <div
                className={cn(
                    "flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer transition-all group",
                    "hover:bg-blue-50/80",
                    isSelected && "bg-blue-100/80 ring-1 ring-blue-200",
                    isFocused && !isSelected && "bg-slate-100 ring-1 ring-slate-300"
                )}
                style={{ paddingLeft: level * INDENT + 8 }}
                onClick={() => onSelect(category._id, category.name)}
            >
                {/* Expand/Collapse Chevron */}
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation()
                        if (hasChildren) onToggle(category._id)
                    }}
                    className={cn(
                        "p-0.5 rounded transition-all relative z-10 flex-shrink-0",
                        hasChildren ? "hover:bg-blue-100" : "invisible"
                    )}
                >
                    <motion.div
                        animate={{ rotate: isExpanded ? 90 : 0 }}
                        transition={{ duration: 0.12 }}
                    >
                        <ChevronRight className="h-3 w-3 text-slate-400" />
                    </motion.div>
                </button>

                {/* Micro Icon (14px) */}
                <div
                    className="flex items-center justify-center flex-shrink-0 rounded bg-gradient-to-br from-blue-500 to-blue-600 shadow-sm"
                    style={{ width: ICON_SIZE, height: ICON_SIZE }}
                >
                    {isExpanded ? (
                        <FolderOpen className="text-white" style={{ width: 10, height: 10 }} />
                    ) : (
                        <Folder className="text-white" style={{ width: 10, height: 10 }} />
                    )}
                </div>

                {/* Category Name */}
                <span className={cn(
                    "text-[13px] flex-1 truncate leading-tight",
                    hasChildren && "font-medium text-[14px]",
                    isSelected ? "text-blue-700 font-medium" : "text-slate-700"
                )}>
                    {renderName()}
                </span>

                {/* Selected Checkmark */}
                {isSelected && (
                    <Check className="h-4 w-4 text-blue-600 flex-shrink-0" />
                )}
            </div>

            {/* Children */}
            <AnimatePresence>
                {isExpanded && hasChildren && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.12 }}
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
                                searchQuery={searchQuery}
                                matchingIds={matchingIds}
                                focusedId={focusedId}
                            />
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

// ============================================================================
// MAIN COMPONENT - Elite Category Dropdown
// ============================================================================

export function CategoryTreeSelect({
    value,
    onValueChange,
    onPathChange,
    placeholder = "Select Category",
    className,
}: CategoryTreeSelectProps) {
    const t = useTranslations('Inventory.categories')
    const [open, setOpen] = useState(false)
    const [categories, setCategories] = useState<Category[]>([])
    const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
    const [selectedName, setSelectedName] = useState<string>("")
    const [selectedPath, setSelectedPath] = useState<string[]>([])
    const [loading, setLoading] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [focusedId, setFocusedId] = useState<string | undefined>()

    const searchInputRef = useRef<HTMLInputElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)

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

    // Build full path from root to selected category
    const buildCategoryPath = useCallback((id: string, cats: Category[], path: string[] = []): string[] | null => {
        for (const cat of cats) {
            const currentPath = [...path, cat.name]
            if (cat._id === id) {
                return currentPath
            }
            if (cat.children && cat.children.length > 0) {
                const found = buildCategoryPath(id, cat.children, currentPath)
                if (found) return found
            }
        }
        return null
    }, [])

    // Get all category IDs in order (for keyboard navigation)
    const flatCategoryIds = useMemo(() => {
        const ids: string[] = []

        function traverse(cats: Category[]) {
            for (const cat of cats) {
                ids.push(cat._id)
                if (cat.children && expandedIds.has(cat._id)) {
                    traverse(cat.children)
                }
            }
        }

        traverse(categories)
        return ids
    }, [categories, expandedIds])

    // Matching IDs for search
    const matchingIds = useMemo(() => {
        if (!searchQuery.trim()) return new Set<string>()
        return getMatchingCategoryIds(categories, searchQuery)
    }, [categories, searchQuery])

    // Auto-expand matching branches when searching
    useEffect(() => {
        if (searchQuery.trim() && matchingIds.size > 0) {
            setExpandedIds(prev => new Set([...prev, ...matchingIds]))
        }
    }, [searchQuery, matchingIds])

    // Fetch categories
    useEffect(() => {
        const shouldFetch = (open || value) && categories.length === 0
        if (shouldFetch) {
            setLoading(true)
            const token = localStorage.getItem('token');
            const headers: HeadersInit = token ? { 'Authorization': `Bearer ${token}` } : {};
            fetch(API_BASE_URL + "/categories/", { headers })
                .then(res => res.json())
                .then(data => {
                    if (Array.isArray(data)) {
                        const tree = buildTree(data)
                        setCategories(tree)
                        if (value) {
                            const name = findCategoryName(value, tree)
                            setSelectedName(name)
                            const path = buildCategoryPath(value, tree)
                            if (path) {
                                setSelectedPath(path)
                                if (onPathChange) onPathChange(path)
                            }
                        }
                    }
                })
                .catch(console.error)
                .finally(() => setLoading(false))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, value, categories.length, buildTree, findCategoryName, buildCategoryPath])

    // Update selected info when value changes
    useEffect(() => {
        if (value && categories.length > 0) {
            setSelectedName(findCategoryName(value, categories))
            const path = buildCategoryPath(value, categories)
            if (path) setSelectedPath(path)
        }
    }, [value, categories, findCategoryName, buildCategoryPath])

    // Focus search input when open
    useEffect(() => {
        if (open && searchInputRef.current) {
            setTimeout(() => searchInputRef.current?.focus(), 50)
        }
        if (!open) {
            setSearchQuery("")
            setFocusedId(undefined)
        }
    }, [open])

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
        const path = buildCategoryPath(id, categories)
        if (path) {
            setSelectedPath(path)
            if (onPathChange) onPathChange(path)
        }
        setOpen(false)
    }

    // Keyboard navigation
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!open) return

        const visibleIds = searchQuery.trim()
            ? flatCategoryIds.filter(id => matchingIds.has(id))
            : flatCategoryIds

        if (visibleIds.length === 0) return

        const currentIndex = focusedId ? visibleIds.indexOf(focusedId) : -1

        switch (e.key) {
            case "ArrowDown":
                e.preventDefault()
                if (currentIndex < visibleIds.length - 1) {
                    setFocusedId(visibleIds[currentIndex + 1])
                } else if (currentIndex === -1) {
                    setFocusedId(visibleIds[0])
                }
                break
            case "ArrowUp":
                e.preventDefault()
                if (currentIndex > 0) {
                    setFocusedId(visibleIds[currentIndex - 1])
                }
                break
            case "Enter":
                e.preventDefault()
                if (focusedId) {
                    const name = findCategoryName(focusedId, categories)
                    handleSelect(focusedId, name)
                }
                break
            case "ArrowRight":
                e.preventDefault()
                if (focusedId && !expandedIds.has(focusedId)) {
                    handleToggle(focusedId)
                }
                break
            case "ArrowLeft":
                e.preventDefault()
                if (focusedId && expandedIds.has(focusedId)) {
                    handleToggle(focusedId)
                }
                break
            case "Escape":
                e.preventDefault()
                setOpen(false)
                break
        }
    }

    // Breadcrumb display for closed state
    const renderBreadcrumb = () => {
        if (!value || selectedPath.length === 0) {
            return <span className="text-slate-500">{placeholder}</span>
        }

        if (selectedPath.length === 1) {
            return <span className="text-slate-800">{selectedPath[0]}</span>
        }

        return (
            <span className="flex items-center gap-1 truncate">
                {selectedPath.slice(0, -1).map((segment, idx) => (
                    <span key={idx} className="flex items-center gap-1 text-slate-400">
                        <span className="truncate max-w-[60px]">{segment}</span>
                        <ChevronRight className="h-3 w-3 flex-shrink-0" />
                    </span>
                ))}
                <span className="text-slate-800 font-medium truncate">
                    {selectedPath[selectedPath.length - 1]}
                </span>
            </span>
        )
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className={cn(
                        "w-full justify-between rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-left font-normal h-auto min-h-[44px] py-2",
                        className
                    )}
                >
                    <div className="flex items-center gap-2 truncate overflow-hidden">
                        {value && (
                            <div
                                className="flex items-center justify-center flex-shrink-0 rounded bg-gradient-to-br from-blue-500 to-blue-600 shadow-sm"
                                style={{ width: ICON_SIZE, height: ICON_SIZE }}
                            >
                                <Folder className="text-white" style={{ width: 10, height: 10 }} />
                            </div>
                        )}
                        <div className="truncate text-[13px]">
                            {renderBreadcrumb()}
                        </div>
                    </div>
                    <ChevronRight className={cn(
                        "h-4 w-4 shrink-0 opacity-50 transition-transform ml-2",
                        open && "rotate-90"
                    )} />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                className="w-[360px] p-0 overflow-hidden border-slate-200/80 shadow-xl"
                align="start"
                style={{
                    backdropFilter: "blur(12px)",
                    background: "rgba(255, 255, 255, 0.95)",
                }}
                onKeyDown={handleKeyDown}
            >
                {/* Sticky Search Bar */}
                <div className="sticky top-0 z-10 p-2 border-b border-slate-100 bg-white/90 backdrop-blur-sm">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            ref={searchInputRef}
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder={t('search')}
                            className="pl-9 pr-8 h-9 rounded-lg border-slate-200 text-[13px] focus-visible:ring-blue-500"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 rounded transition-colors"
                            >
                                <X className="h-3 w-3 text-slate-400" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Tree Content */}
                <div
                    ref={containerRef}
                    className="max-h-[280px] overflow-y-auto p-2"
                >
                    {loading ? (
                        <div className="flex items-center justify-center py-8">
                            <div className="h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : categories.length === 0 ? (
                        <div className="text-center py-8 text-[13px] text-slate-500">
                            {t('noCategories')}
                        </div>
                    ) : searchQuery && matchingIds.size === 0 ? (
                        <div className="text-center py-8 text-[13px] text-slate-500">
                            {t('noMatching')}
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
                                    searchQuery={searchQuery}
                                    matchingIds={matchingIds}
                                    focusedId={focusedId}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Keyboard hints */}
                <div className="sticky bottom-0 px-3 py-1.5 border-t border-slate-100 bg-slate-50/90 backdrop-blur-sm">
                    <div className="flex items-center gap-3 text-[10px] text-slate-400">
                        <span><kbd className="px-1 py-0.5 bg-white rounded border text-[9px]">↑↓</kbd> {t('hints.navigate')}</span>
                        <span><kbd className="px-1 py-0.5 bg-white rounded border text-[9px]">←→</kbd> {t('hints.expand')}</span>
                        <span><kbd className="px-1 py-0.5 bg-white rounded border text-[9px]">Enter</kbd> {t('hints.select')}</span>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    )
}
