"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from "@dnd-kit/core"
import {
    useSortable,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
    ChevronRight,
    Plus,
    Edit2,
    Trash2,
    Folder,
    FolderOpen,
    GripVertical,
    Check,
    X,
    Package,
    Tag,
    ChevronDown,
    Search,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"
import { API_BASE_URL } from "@/lib/api-config";

// ===== TYPES =====

type ItemType = "category" | "product" | "variant"

interface CatalogItem {
    _id: string
    name: string
    type: ItemType
    parent_id?: string
    children?: CatalogItem[]
    sku?: string
    price?: number
}

interface CatalogTreeProps {
    categories: any[]
    products?: any[]
    onRefresh: () => void
}

// ===== CONSTANTS =====
const INDENT = 32 // pixels per level
const ROW_HEIGHT = 44 // approximate row height
const CURVE_RADIUS = 10 // radius of the curve
const LINE_COLOR = "#93C5FD"
const STROKE_WIDTH = 1

// ===== SORTABLE ITEM (with integrated SVG lines) =====

function SortableCatalogItem({
    item,
    level,
    isLast,
    parentLines,
    expanded,
    onToggle,
    onAddChild,
    onEdit,
    onDelete,
}: {
    item: CatalogItem
    level: number
    isLast: boolean
    parentLines: boolean[] // true means parent at that level has more siblings below
    expanded: Record<string, boolean>
    onToggle: (id: string) => void
    onAddChild: (parentId: string, name: string, type: ItemType) => Promise<void>
    onEdit: (item: CatalogItem) => void
    onDelete: (id: string, type: ItemType) => void
}) {
    const t = useTranslations('Inventory.catalog')
    const tCommon = useTranslations('Inventory.common')

    const [isAddingChild, setIsAddingChild] = useState(false)
    const [newChildName, setNewChildName] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    const hasChildren = item.children && item.children.length > 0
    const isExpanded = expanded[item._id]
    const canHaveChildren = item.type !== "variant"

    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item._id })

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    }

    useEffect(() => {
        if (isAddingChild && inputRef.current) inputRef.current.focus()
    }, [isAddingChild])

    const handleAddChild = async () => {
        if (!newChildName.trim()) return
        setIsSubmitting(true)
        const childType: ItemType = item.type === "category" ? "category" : "variant"
        await onAddChild(item._id, newChildName.trim(), childType)
        setNewChildName("")
        setIsAddingChild(false)
        setIsSubmitting(false)
    }

    const getIcon = () => {
        switch (item.type) {
            case "category":
                return isExpanded ? <FolderOpen className="h-3.5 w-3.5 text-white" /> : <Folder className="h-3.5 w-3.5 text-white" />
            case "product":
                return <Package className="h-3.5 w-3.5 text-white" />
            case "variant":
                return <Tag className="h-3 w-3 text-white" />
        }
    }

    const getIconClass = () => {
        switch (item.type) {
            case "category": return "catalog-icon-category"
            case "product": return "catalog-icon-product"
            case "variant": return "catalog-icon-variant"
        }
    }

    const getNameClass = () => {
        switch (item.type) {
            case "category": return "catalog-name-category"
            case "product": return "catalog-name-product"
            case "variant": return "catalog-name-variant"
        }
    }

    const childParentLines = [...parentLines, !isLast]
    const leftOffset = level * INDENT
    const hIndent = INDENT / 2

    return (
        <div ref={setNodeRef} style={style} className="relative">
            {/* SVG Layer for ALL lines at this item */}
            {level > 0 && (
                <svg
                    className="absolute top-0 left-0 pointer-events-none overflow-visible"
                    style={{ width: leftOffset + INDENT, height: ROW_HEIGHT }}
                >
                    {/* Parent vertical continuation lines - only for ANCESTOR levels, not current level */}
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

                    {/* Current branch: smooth curved connector only (no extra vertical line going up) */}
                    <path
                        d={`
                            M ${level * INDENT - hIndent} 0
                            L ${level * INDENT - hIndent} ${ROW_HEIGHT / 2 - CURVE_RADIUS}
                            Q ${level * INDENT - hIndent} ${ROW_HEIGHT / 2}, ${level * INDENT - hIndent + CURVE_RADIUS} ${ROW_HEIGHT / 2}
                            L ${level * INDENT - 6} ${ROW_HEIGHT / 2}
                        `}
                        fill="none"
                        stroke={LINE_COLOR}
                        strokeWidth={STROKE_WIDTH}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    {/* Continue vertical line ONLY if there are more siblings below this item */}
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

            {/* Main Row */}
            <div
                className={cn("catalog-row group", isDragging && "catalog-row-dragging")}
                style={{ paddingLeft: leftOffset + 24 }}
            >
                {/* Drag Handle */}
                <div className="drag-handle mr-2" {...attributes} {...listeners}>
                    <GripVertical className="h-4 w-4" />
                </div>

                {/* Expand/Collapse Chevron */}
                <button
                    onClick={() => hasChildren && onToggle(item._id)}
                    className={cn(
                        "p-0.5 rounded-md transition-all mr-1 relative z-10",
                        hasChildren ? "hover:bg-blue-50 text-slate-400" : "invisible"
                    )}
                >
                    <motion.div animate={{ rotate: isExpanded ? 90 : 0 }} transition={{ duration: 0.15, ease: "easeOut" }}>
                        <ChevronRight className="h-4 w-4" />
                    </motion.div>
                </button>

                {/* Type Icon */}
                <div className={cn("catalog-icon mr-3", getIconClass())}>{getIcon()}</div>

                {/* Item Name */}
                {item.type === "variant" ? (
                    <span className="variant-pill">
                        <Tag className="h-3 w-3" />
                        {item.name}
                    </span>
                ) : (
                    <span className={cn("flex-1", getNameClass())}>
                        {item.name}
                        {item.sku && <span className="ml-2 text-xs text-slate-400 font-mono">{item.sku}</span>}
                    </span>
                )}

                {/* Hover Action Bar */}
                <div className="catalog-actions">
                    {canHaveChildren && (
                        <button className="catalog-action-btn" onClick={() => { setIsAddingChild(true); if (!isExpanded) onToggle(item._id); }} title={t('addChild')}>
                            <Plus className="h-4 w-4" />
                        </button>
                    )}
                    <button className="catalog-action-btn" onClick={() => onEdit(item)} title={tCommon('edit')}>
                        <Edit2 className="h-4 w-4" />
                    </button>
                    <button className="catalog-action-btn catalog-action-btn-danger" onClick={() => onDelete(item._id, item.type)} title={tCommon('delete')}>
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {/* Inline Add Child */}
            <AnimatePresence>
                {isAddingChild && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.15 }}
                        className="overflow-hidden"
                    >
                        <div className="ghost-row flex items-center py-2.5 px-3 gap-2" style={{ marginLeft: (level + 1) * INDENT + 24 }}>
                            <div className={cn("catalog-icon", getIconClass())}>
                                {item.type === "category" ? <Folder className="h-3.5 w-3.5 text-white" /> : <Tag className="h-3 w-3 text-white" />}
                            </div>
                            <Input
                                ref={inputRef}
                                value={newChildName}
                                onChange={(e) => setNewChildName(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") handleAddChild()
                                    if (e.key === "Escape") { setIsAddingChild(false); setNewChildName(""); }
                                }}
                                placeholder={item.type === "category" ? t('newSubcategory') : t('newVariant')}
                                className="h-8 flex-1 text-sm bg-transparent border-0 focus-visible:ring-0"
                                disabled={isSubmitting}
                            />
                            <Button size="icon" className="h-7 w-7 bg-blue-500 hover:bg-blue-600" onClick={handleAddChild} disabled={!newChildName.trim() || isSubmitting}>
                                <Check className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-slate-100 text-slate-400" onClick={() => { setIsAddingChild(false); setNewChildName(""); }}>
                                <X className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Children */}
            <AnimatePresence>
                {isExpanded && hasChildren && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                    >
                        <SortableContext items={item.children!.map((c) => c._id)} strategy={verticalListSortingStrategy}>
                            {item.children!.map((child, index) => (
                                <SortableCatalogItem
                                    key={child._id}
                                    item={child}
                                    level={level + 1}
                                    isLast={index === item.children!.length - 1}
                                    parentLines={childParentLines}
                                    expanded={expanded}
                                    onToggle={onToggle}
                                    onAddChild={onAddChild}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                />
                            ))}
                        </SortableContext>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

// ===== MAIN CATALOG TREE =====

export function CatalogTree({ categories, products = [], onRefresh }: CatalogTreeProps) {
    const t = useTranslations('Inventory.catalog')
    const tCommon = useTranslations('Inventory.common')

    const [expanded, setExpanded] = useState<Record<string, boolean>>({})
    const [isAddingRoot, setIsAddingRoot] = useState(false)
    const [newRootName, setNewRootName] = useState("")
    const [searchQuery, setSearchQuery] = useState("")
    const rootInputRef = useRef<HTMLInputElement>(null)

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    )

    const buildTree = useCallback((): CatalogItem[] => {
        const categoryMap = new Map<string, CatalogItem>()
        categories.forEach((c) => categoryMap.set(c._id, { ...c, type: "category" as ItemType, children: [] }))

        const roots: CatalogItem[] = []
        categoryMap.forEach((node) => {
            if (node.parent_id && categoryMap.has(node.parent_id)) {
                categoryMap.get(node.parent_id)!.children!.push(node)
            } else {
                roots.push(node)
            }
        })

        products.forEach((p) => {
            const productItem: CatalogItem = {
                _id: p._id, name: p.name, type: "product", parent_id: p.category_id, sku: p.sku, price: p.price,
                children: p.variants?.map((v: any) => ({ _id: v._id || `${p._id}-${v.name}`, name: v.name, type: "variant" as ItemType, parent_id: p._id })) || [],
            }
            if (p.category_id && categoryMap.has(p.category_id)) categoryMap.get(p.category_id)!.children!.push(productItem)
        })

        return roots
    }, [categories, products])

    const tree = buildTree()

    const toggleExpand = (id: string) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))
    const expandAll = () => {
        const all: Record<string, boolean> = {}
        const recurse = (items: CatalogItem[]) => items.forEach((i) => { all[i._id] = true; if (i.children) recurse(i.children) })
        recurse(tree)
        setExpanded(all)
    }
    const collapseAll = () => setExpanded({})

    const handleAddChild = async (parentId: string, name: string, type: ItemType) => {
        if (type === "category") {
            await fetch(API_BASE_URL + "/categories/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, parent_id: parentId }) })
        }
        setExpanded((prev) => ({ ...prev, [parentId]: true }))
        onRefresh()
    }

    const handleAddRoot = async () => {
        if (!newRootName.trim()) return
        await fetch(API_BASE_URL + "/categories/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: newRootName.trim() }) })
        setNewRootName(""); setIsAddingRoot(false); onRefresh()
    }

    const handleDelete = async (id: string, type: ItemType) => {
        if (!confirm(t('deleteConfirm', { type }))) return
        await fetch(type === "category" ? `${API_BASE_URL}/categories/${id}` : `${API_BASE_URL}/products/${id}`, { method: "DELETE" })
        onRefresh()
    }

    const handleEdit = (item: CatalogItem) => {
        const newName = prompt(t('editPrompt', { type: item.type }), item.name)
        if (newName && newName !== item.name) {
            fetch(item.type === "category" ? `${API_BASE_URL}/categories/${item._id}` : `${API_BASE_URL}/products/${item._id}`,
                { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: newName }) }
            ).then(() => onRefresh())
        }
    }

    const handleDragEnd = (event: DragEndEvent) => { if (event.over && event.active.id !== event.over.id) onRefresh() }

    useEffect(() => { if (isAddingRoot && rootInputRef.current) rootInputRef.current.focus() }, [isAddingRoot])

    return (
        <div className="catalog-container overflow-hidden">
            {/* Header */}
            <div className="catalog-header flex items-center justify-between px-5 py-4 rounded-t-xl">
                <div className="flex items-center gap-4 flex-1">
                    <div className="catalog-search flex items-center gap-2 px-3 py-2 flex-1 max-w-xs">
                        <Search className="h-4 w-4 text-slate-400" />
                        <input type="text" placeholder={t('search')} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                            className="flex-1 bg-transparent border-0 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none" />
                    </div>
                    <span className="text-xs text-slate-500 font-medium">{t('stats', { categories: categories.length, products: products.length })}</span>
                </div>
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={expandAll} className="text-xs text-slate-500 hover:text-slate-700 hover:bg-slate-100 gap-1.5">
                        <ChevronDown className="h-3 w-3" /> {t('expand')}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={collapseAll} className="text-xs text-slate-500 hover:text-slate-700 hover:bg-slate-100 gap-1.5">
                        <ChevronRight className="h-3 w-3" /> {t('collapse')}
                    </Button>
                </div>
            </div>

            {/* Tree Content */}
            <div className="p-5 min-h-[350px]">
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    {tree.length === 0 && !isAddingRoot ? (
                        <div className="catalog-empty flex flex-col items-center justify-center py-14 text-center">
                            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 mb-4"><Folder className="h-8 w-8 text-blue-500" /></div>
                            <p className="text-sm font-medium text-slate-700 mb-1">{t('emptyTitle')}</p>
                            <p className="text-xs text-slate-500 mb-4">{t('emptyDesc')}</p>
                            <Button onClick={() => setIsAddingRoot(true)} className="gap-2"><Plus className="h-4 w-4" /> {t('addCategory')}</Button>
                        </div>
                    ) : (
                        <div>
                            <SortableContext items={tree.map((i) => i._id)} strategy={verticalListSortingStrategy}>
                                {tree.map((item, idx) => (
                                    <SortableCatalogItem key={item._id} item={item} level={0} isLast={idx === tree.length - 1} parentLines={[]}
                                        expanded={expanded} onToggle={toggleExpand} onAddChild={handleAddChild} onEdit={handleEdit} onDelete={handleDelete} />
                                ))}
                            </SortableContext>

                            <AnimatePresence>
                                {isAddingRoot && (
                                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                                        <div className="ghost-row flex items-center py-2.5 px-3 gap-2 mt-2 ml-6">
                                            <div className="catalog-icon catalog-icon-category"><Folder className="h-3.5 w-3.5 text-white" /></div>
                                            <Input ref={rootInputRef} value={newRootName} onChange={(e) => setNewRootName(e.target.value)}
                                                onKeyDown={(e) => { if (e.key === "Enter") handleAddRoot(); if (e.key === "Escape") { setIsAddingRoot(false); setNewRootName(""); } }}
                                                placeholder={t('newSubcategory')} className="h-8 flex-1 text-sm bg-transparent border-0 focus-visible:ring-0" />
                                            <Button size="icon" className="h-7 w-7 bg-blue-500 hover:bg-blue-600" onClick={handleAddRoot} disabled={!newRootName.trim()}>
                                                <Check className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-slate-100 text-slate-400" onClick={() => { setIsAddingRoot(false); setNewRootName(""); }}>
                                                <X className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {!isAddingRoot && tree.length > 0 && (
                                <button onClick={() => setIsAddingRoot(true)} className="flex items-center gap-2 py-2.5 px-3 mt-2 ml-6 text-sm text-slate-400 hover:text-blue-500 rounded-lg hover:bg-blue-50">
                                    <Plus className="h-4 w-4" /> {t('addCategory')}
                                </button>
                            )}
                        </div>
                    )}
                </DndContext>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-center gap-4 px-5 py-3 border-t border-slate-100 bg-slate-50/50 rounded-b-xl">
                <div className="legend-pill"><div className="catalog-icon catalog-icon-category" style={{ width: 16, height: 16 }}><Folder className="h-2.5 w-2.5 text-white" /></div>{t('legend.category')}</div>
                <div className="legend-pill"><div className="catalog-icon catalog-icon-product" style={{ width: 16, height: 16 }}><Package className="h-2.5 w-2.5 text-white" /></div>{t('legend.product')}</div>
                <div className="legend-pill"><div className="catalog-icon catalog-icon-variant" style={{ width: 14, height: 14 }}><Tag className="h-2 w-2 text-white" /></div>{t('legend.variant')}</div>
            </div>
        </div>
    )
}
