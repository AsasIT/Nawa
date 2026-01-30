"use client"

import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { useEffect, useState, useMemo, useCallback } from "react"
import { Badge } from "@/components/ui/badge"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { ProductForm } from "@/components/products/product-form"
import { useTranslations } from "next-intl"
import { Search, MoreVertical, Edit2, Copy, Trash2, Package, SlidersHorizontal, Shirt, ChevronRight, X } from "lucide-react"
import type { Product } from "@/types"
import { API_BASE_URL } from "@/lib/api-config";

// --- Helper Functions ---

// Flatten category tree to map
const buildCategoryMap = (categories: any[]): Map<string, string> => {
    const map = new Map<string, string>();

    // First pass: map ID to node
    const nodeMap = new Map<string, any>();
    const flatten = (items: any[]) => {
        items.forEach(item => {
            nodeMap.set(item._id, item);
            if (item.children) flatten(item.children);
        });
    }
    flatten(categories);

    // Second pass: build names (recursive lookup not strictly needed if we just want name, 
    // but if we want path we need traversal. User asked for "tree category not just name" implies path?)
    // "the category should show the tree category not just the name" -> Yes, path.

    // Helper to get full path
    const getPath = (node: any): string => {
        if (!node) return "";
        const parent = node.parent_id ? nodeMap.get(node.parent_id) : null;
        return parent ? `${getPath(parent)} > ${node.name}` : node.name;
    }

    nodeMap.forEach((node, id) => {
        map.set(id, getPath(node));
    });

    return map;
}

// --- Sub-components ---

function SkeletonRow() {
    return (
        <TableRow className="border-b border-slate-100">
            <TableCell className="py-4 px-4"><div className="skeleton w-10 h-10 rounded-lg" /></TableCell>
            <TableCell className="py-4 px-4">
                <div className="flex flex-col gap-2">
                    <div className="skeleton h-4 w-32" />
                    <div className="skeleton h-3 w-24" />
                </div>
            </TableCell>
            <TableCell className="py-4 px-4"><div className="skeleton h-6 w-20 rounded-md" /></TableCell>
            <TableCell className="py-4 px-4">
                <div className="flex items-center gap-2">
                    <div className="skeleton h-4 w-8" />
                    <div className="skeleton h-5 w-16 rounded-full" />
                </div>
            </TableCell>
            <TableCell className="py-4 px-4 text-right"><div className="skeleton h-4 w-16 ml-auto" /></TableCell>
            <TableCell className="py-4 px-4"><div className="skeleton h-8 w-8 rounded-lg" /></TableCell>
        </TableRow>
    );
}

function StatusBadge({ quantity }: { quantity: number }) {
    const t = useTranslations('Inventory.products.stockStatus');
    if (quantity === 0) {
        return (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700">
                {t('outOfStock')}
            </span>
        );
    }
    if (quantity <= 5) {
        return (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 badge-low-stock">
                {t('lowStock')}
            </span>
        );
    }
    return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
            {t('inStock')}
        </span>
    );
}

function ProductTableRow({
    product,
    index,
    categoryName,
    onEdit,
    onDuplicate,
    onDelete
}: {
    product: Product & { price_currency?: string };
    index: number;
    categoryName?: string;
    onEdit: (p: Product) => void;
    onDuplicate: (p: Product) => void;
    onDelete: (p: Product) => void;
}) {
    const t = useTranslations('Inventory.products');

    return (
        <TableRow
            className={`group hover:bg-slate-50/70 transition-colors border-b border-slate-100 last:border-b-0 animate-slide-up stagger-${Math.min(index + 1, 10)}`}
            style={{ opacity: 0 }}
        >
            <TableCell className="py-4 px-4">
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center relative group">
                    {(() => {
                        // Logic: Random variant image if available, else main image
                        let displayImage = product.images?.[0];
                        const hasVariants = product.variants && product.variants.length > 0;

                        if (hasVariants) {
                            const allVariantImages = product.variants?.flatMap(v => v.images || []).filter(img => !!img) || [];
                            if (allVariantImages.length > 0) {
                                // Pseudo-random stable selection
                                const randomIndex = Math.floor((product.name.length + (product.stock_quantity || 0)) % allVariantImages.length);
                                displayImage = allVariantImages[randomIndex];
                            }
                        }

                        return displayImage ? (
                            <img src={displayImage} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                            <Shirt className="h-5 w-5 text-slate-300" />
                        )
                    })()}
                </div>
            </TableCell>
            <TableCell className="py-4 px-4">
                <div className="flex flex-col">
                    <span className="font-semibold text-slate-900 text-sm">{product.name}</span>
                    <span className="text-xs text-slate-500 mt-0.5">{product.item_code || product.sku || product.description?.slice(0, 40) || 'No SKU'}</span>
                </div>
            </TableCell>
            <TableCell className="py-4 px-4">
                <Badge variant="secondary" className="font-medium text-xs bg-slate-100 text-slate-600 hover:bg-slate-100 rounded-md px-2 py-0.5 max-w-[200px] truncate block">
                    {categoryName || t('uncategorized')}
                </Badge>
            </TableCell>
            <TableCell className="py-4 px-4">
                <div className="flex items-center gap-2.5">
                    <span className="font-medium text-sm text-slate-900 tabular-nums w-8">{product.stock_quantity}</span>
                    <StatusBadge quantity={product.stock_quantity} />
                </div>
            </TableCell>
            <TableCell className="py-4 px-4 text-right">
                <span className="font-semibold text-sm text-slate-900 tabular-nums">{product.price.toLocaleString()}</span>
                <span className="text-xs text-slate-400 ml-1 uppercase">{product.price_currency || "USD"}</span>
            </TableCell>
            <TableCell className="py-4 px-4">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Actions for ${product.name}`}
                            className="h-8 w-8 opacity-40 group-hover:opacity-100 hover:bg-blue-50 hover:shadow-[0_0_0_3px_rgba(59,130,246,0.15)] transition-all rounded-lg btn-tactile"
                        >
                            <MoreVertical className="h-4 w-4 text-slate-600" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44 rounded-lg shadow-lg border-slate-200 animate-scale-in">
                        <DropdownMenuItem onClick={() => onEdit(product)} className="gap-2.5 cursor-pointer py-2">
                            <Edit2 className="h-4 w-4 text-slate-500" /> {t('actions.editProduct')}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDuplicate(product)} className="gap-2.5 cursor-pointer py-2">
                            <Copy className="h-4 w-4 text-slate-500" /> {t('actions.duplicate')}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => onDelete(product)} className="gap-2.5 cursor-pointer py-2 text-red-600 focus:text-red-600 focus:bg-red-50">
                            <Trash2 className="h-4 w-4" /> {t('actions.delete')}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </TableCell>
        </TableRow >
    );
}

function EmptySearchResults({ query, onClear }: { query: string; onClear: () => void }) {
    const t = useTranslations('Inventory.products');
    const tCommon = useTranslations('Inventory.common');

    return (
        <TableRow>
            <TableCell colSpan={6} className="h-48 text-center">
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

export default function ProductsPage() {
    const t = useTranslations('Inventory.products');
    const tCommon = useTranslations('Inventory.common');
    const [products, setProducts] = useState<Product[]>([]);
    const [categoryMap, setCategoryMap] = useState<Map<string, string>>(new Map());
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearchFocused, setIsSearchFocused] = useState(false);

    // Controlled Form State
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined);

    const fetchCategories = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const headers: HeadersInit = token ? { 'Authorization': `Bearer ${token}` } : {};
            const res = await fetch(API_BASE_URL + "/categories/", { headers });
            if (!res.ok) {
                console.error('Categories fetch failed:', res.status);
                return;
            }
            const data = await res.json();
            if (Array.isArray(data)) {
                setCategoryMap(buildCategoryMap(data));
            }
        } catch (error) {
            console.error("Failed to fetch categories", error);
        }
    }, []);

    const fetchProducts = useCallback(() => {
        setLoading(true);
        const token = localStorage.getItem('token');
        const headers: HeadersInit = token ? { 'Authorization': `Bearer ${token}` } : {};
        fetch(API_BASE_URL + "/products/", { headers })
            .then((res) => {
                if (!res.ok) throw new Error('Failed to fetch');
                return res.json();
            })
            .then((data) => {
                setProducts(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Failed to fetch products", err);
                setProducts([]);
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, [fetchProducts, fetchCategories]);

    const handleEdit = (product: Product) => {
        setEditingProduct(product);
        setIsFormOpen(true);
    };

    const handleDuplicate = (product: Product) => {
        // Create a copy but undefined _id so form treats it as new
        const { _id, ...rest } = product;
        // setEditingProduct(rest as Product); // Cast because we stripped ID
        // Actually, passing an object without ID is fine if ProductForm handles it (we made it handle any)
        setEditingProduct({ ...rest } as any);
        setIsFormOpen(true);
    };

    const handleDelete = async (product: Product) => {
        if (!confirm(t('deleteConfirm', { name: product.name }))) return;

        try {
            const res = await fetch(`${API_BASE_URL}/products/${product._id}`, {
                method: "DELETE"
            });
            if (res.ok) {
                fetchProducts();
            } else {
                alert("Failed to delete product");
            }
        } catch (e) {
            console.error(e);
            alert("Error deleting product");
        }
    };

    const handleFormSuccess = () => {
        setIsFormOpen(false);
        setEditingProduct(undefined);
        fetchProducts();
    };

    const handleOpenChange = (open: boolean) => {
        setIsFormOpen(open);
        if (!open) setEditingProduct(undefined);
    };

    const filteredProducts = useMemo(() => {
        const query = searchQuery.toLowerCase();
        return products.filter(p => p.name.toLowerCase().includes(query) || p.sku?.toLowerCase().includes(query));
    }, [products, searchQuery]);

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
                    <ProductForm
                        open={isFormOpen}
                        onOpenChange={handleOpenChange}
                        productToEdit={editingProduct}
                        onProductCreated={handleFormSuccess}
                    />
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
                            aria-label="Search items"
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
                    <Table aria-label="Products list">
                        <TableHeader>
                            <TableRow className="bg-slate-50/80 border-b border-slate-200">
                                <TableHead className="w-[60px] py-3.5 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('columns.image')}</TableHead>
                                <TableHead className="py-3.5 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('columns.product')}</TableHead>
                                <TableHead className="py-3.5 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('columns.category')}</TableHead>
                                <TableHead className="py-3.5 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('columns.stock')}</TableHead>
                                <TableHead className="py-3.5 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">{t('columns.price')}</TableHead>
                                <TableHead className="w-[50px] py-3.5 px-4"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                            ) : searchQuery && filteredProducts.length === 0 ? (
                                <EmptySearchResults query={searchQuery} onClear={() => setSearchQuery("")} />
                            ) : filteredProducts.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-48 text-center text-slate-500">
                                        <div className="flex flex-col items-center gap-3">
                                            <Package className="h-12 w-12 text-slate-300" aria-hidden="true" />
                                            <span className="text-sm">{t('empty')}</span>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredProducts.map((p, i) => (
                                    <ProductTableRow
                                        key={p._id}
                                        product={p}
                                        index={i}
                                        categoryName={p.category ? categoryMap.get(p.category) : undefined}
                                        onEdit={handleEdit}
                                        onDuplicate={handleDuplicate}
                                        onDelete={handleDelete}
                                    />
                                ))
                            )}
                        </TableBody>
                    </Table>
                </article>

                {/* Footer Stats */}
                {!loading && filteredProducts.length > 0 && (
                    <footer className="flex items-center justify-between mt-4 text-sm text-slate-500 animate-slide-up" style={{ animationDelay: '300ms' }}>
                        <span>{tCommon('showing', { count: filteredProducts.length, total: products.length })}</span>
                    </footer>
                )}
            </div>
        </div>
    )
}
