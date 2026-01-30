"use client"

import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Warehouse, MapPin, Calendar, Search, SlidersHorizontal, ChevronRight, X, MoreVertical, Edit2, Trash2 } from "lucide-react"
import { useTranslations } from "next-intl"
import { API_BASE_URL } from "@/lib/api-config";

// --- Sub-components ---

function SkeletonRow() {
    return (
        <TableRow className="border-b border-slate-100">
            <TableCell className="py-4 px-4"><div className="skeleton w-10 h-10 rounded-lg" /></TableCell>
            <TableCell className="py-4 px-4"><div className="skeleton h-4 w-32" /></TableCell>
            <TableCell className="py-4 px-4"><div className="skeleton h-4 w-48" /></TableCell>
            <TableCell className="py-4 px-4"><div className="skeleton h-4 w-24" /></TableCell>
            <TableCell className="py-4 px-4"><div className="skeleton h-8 w-8 rounded-lg" /></TableCell>
        </TableRow>
    );
}

function EmptySearchResults({ query, onClear }: { query: string; onClear: () => void }) {
    const t = useTranslations('Inventory.warehouses')
    const tCommon = useTranslations('Inventory.common')
    return (
        <TableRow>
            <TableCell colSpan={5} className="h-48 text-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                        <Search className="h-7 w-7 text-slate-300" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-700">{tCommon('noResults')}</p>
                        <p className="text-sm text-slate-500 mt-1">{t('noMatch', { query })}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={onClear} className="gap-2 rounded-lg btn-tactile">
                        <X className="h-4 w-4" /> {tCommon('clearSearch')}
                    </Button>
                </div>
            </TableCell>
        </TableRow>
    );
}

// --- Main Page ---

export default function WarehousesPage() {
    const t = useTranslations('Inventory.warehouses')
    const tCommon = useTranslations('Inventory.common')
    const [warehouses, setWarehouses] = useState<any[]>([])
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")
    const [isSearchFocused, setIsSearchFocused] = useState(false)
    const [newWarehouse, setNewWarehouse] = useState({ name: "", address: "" })

    const fetchWarehouses = async () => {
        setLoading(true)
        try {
            const token = localStorage.getItem('token');
            const headers: HeadersInit = token ? { 'Authorization': `Bearer ${token}` } : {};
            const res = await fetch(API_BASE_URL + "/warehouses/", { headers })
            const data = await res.json()
            setWarehouses(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Failed to fetch warehouses', error)
            setWarehouses([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchWarehouses()
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const token = localStorage.getItem('token');
        const headers: HeadersInit = { "Content-Type": "application/json" };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        await fetch(API_BASE_URL + "/warehouses/", {
            method: "POST",
            headers,
            body: JSON.stringify(newWarehouse)
        })
        setOpen(false)
        setNewWarehouse({ name: "", address: "" })
        fetchWarehouses()
    }

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this warehouse?")) return
        const token = localStorage.getItem('token');
        const headers: HeadersInit = token ? { 'Authorization': `Bearer ${token}` } : {};
        await fetch(`${API_BASE_URL}/warehouses/${id}`, { method: "DELETE", headers })
        fetchWarehouses()
    }

    const filteredWarehouses = useMemo(() => {
        const query = searchQuery.toLowerCase()
        return warehouses.filter(w =>
            w.name?.toLowerCase().includes(query) ||
            w.address?.toLowerCase().includes(query)
        )
    }, [warehouses, searchQuery])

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
                <header className="flex items-center justify-between mb-8 animate-slide-up" style={{ animationDelay: '50ms' }}>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t('title')}</h1>
                    <Button onClick={() => setOpen(true)} className="gap-2">
                        <Plus className="h-4 w-4" /> {t('add')}
                    </Button>
                </header>

                {/* Search & Filter Bar */}
                <section className="flex items-center gap-3 mb-6 animate-slide-up" style={{ animationDelay: '100ms' }} aria-label="Search and Filter">
                    <div className={`relative search-expandable ${isSearchFocused ? 'max-w-lg' : 'max-w-md'}`} style={{ flex: 1 }}>
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
                        <Input
                            placeholder={t('searchPlaceholder')}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onFocus={() => setIsSearchFocused(true)}
                            onBlur={() => setIsSearchFocused(false)}
                            aria-label="Search warehouses"
                            className="pl-10 pr-10 h-10 rounded-lg border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                        />
                        {searchQuery && (
                            <button onClick={() => setSearchQuery("")} aria-label={tCommon('clearSearch')} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-slate-100 transition-colors">
                                <X className="h-3.5 w-3.5 text-slate-400" />
                            </button>
                        )}
                    </div>
                    <Button variant="outline" className="h-10 px-4 gap-2 rounded-lg border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 shadow-sm btn-tactile">
                        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> {tCommon('filter')}
                    </Button>
                </section>

                {/* Table Card */}
                <article className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-scale-in" style={{ animationDelay: '150ms' }}>
                    <Table aria-label="Warehouses list">
                        <TableHeader>
                            <TableRow className="bg-slate-50/80 border-b border-slate-200">
                                <TableHead className="w-[60px] py-3.5 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('columns.icon')}</TableHead>
                                <TableHead className="py-3.5 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('columns.name')}</TableHead>
                                <TableHead className="py-3.5 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('columns.address')}</TableHead>
                                <TableHead className="py-3.5 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('columns.dateAdded')}</TableHead>
                                <TableHead className="w-[50px] py-3.5 px-4"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                            ) : searchQuery && filteredWarehouses.length === 0 ? (
                                <EmptySearchResults query={searchQuery} onClear={() => setSearchQuery("")} />
                            ) : filteredWarehouses.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-48 text-center text-slate-500">
                                        <div className="flex flex-col items-center gap-3">
                                            <Warehouse className="h-12 w-12 text-slate-300" aria-hidden="true" />
                                            <span className="text-sm">{t('empty')}</span>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredWarehouses.map((w, i) => (
                                    <TableRow
                                        key={w._id}
                                        className={`group hover:bg-slate-50/70 transition-colors border-b border-slate-100 last:border-b-0 animate-slide-up stagger-${Math.min(i + 1, 10)}`}
                                        style={{ opacity: 0 }}
                                    >
                                        <TableCell className="py-4 px-4">
                                            <div className="w-10 h-10 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center">
                                                <Warehouse className="h-5 w-5 text-orange-500" />
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-4 px-4">
                                            <span className="font-semibold text-slate-900 text-sm">{w.name}</span>
                                        </TableCell>
                                        <TableCell className="py-4 px-4">
                                            <div className="flex items-center gap-2 text-slate-600 text-sm">
                                                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                                                {w.address || "No address specified"}
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-4 px-4">
                                            <div className="flex items-center gap-2 text-slate-600 text-sm">
                                                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                                {new Date(w.created_at).toLocaleDateString()}
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-4 px-4">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Actions for ${w.name}`}
                                                        className="h-8 w-8 opacity-40 group-hover:opacity-100 hover:bg-blue-50 hover:shadow-[0_0_0_3px_rgba(59,130,246,0.15)] transition-all rounded-lg btn-tactile"
                                                    >
                                                        <MoreVertical className="h-4 w-4 text-slate-600" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-44 rounded-lg shadow-lg border-slate-200 animate-scale-in">
                                                    <DropdownMenuItem className="gap-2.5 cursor-pointer py-2">
                                                        <Edit2 className="h-4 w-4 text-slate-500" /> {tCommon('edit')}
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem onClick={() => handleDelete(w._id)} className="gap-2.5 cursor-pointer py-2 text-red-600 focus:text-red-600 focus:bg-red-50">
                                                        <Trash2 className="h-4 w-4" /> {tCommon('delete')}
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </article>

                {/* Footer Stats */}
                {!loading && filteredWarehouses.length > 0 && (
                    <footer className="flex items-center justify-between mt-4 text-sm text-slate-500 animate-slide-up" style={{ animationDelay: '300ms' }}>
                        <span>{tCommon('showing', { count: filteredWarehouses.length, total: warehouses.length })}</span>
                    </footer>
                )}
            </div>

            {/* Add Dialog */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Warehouse className="h-5 w-5 text-orange-500" />
                            {t('dialog.title')}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label>{t('dialog.name')}</Label>
                            <Input
                                value={newWarehouse.name}
                                onChange={e => setNewWarehouse({ ...newWarehouse, name: e.target.value })}
                                required
                                placeholder={t('placeholders.name')}
                                className="input-premium"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t('dialog.address')}</Label>
                            <Input
                                value={newWarehouse.address}
                                onChange={e => setNewWarehouse({ ...newWarehouse, address: e.target.value })}
                                placeholder={t('placeholders.address')}
                                className="input-premium"
                            />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>{tCommon('cancel')}</Button>
                            <Button type="submit">{t('dialog.save')}</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
