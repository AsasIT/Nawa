"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, Upload, Save, X, Trash2, Settings, ScanBarcode, Image as ImageIcon, CheckCircle2, AlertCircle, Wand2, Info } from "lucide-react"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import { Variant, VisibilityStatus } from "@/types"
import { CURRENCIES } from "@/constants/inventory"
import { CategoryTreeSelect } from "@/components/products/category-tree-select"
import { generateNawaSKU, getCategoryCode } from "@/lib/sku-engine"
import { SkuDisplay } from "@/components/products/sku-display"
import { MiniLabel } from "@/components/products/sticker-preview"
import { API_BASE_URL } from "@/lib/api-config";

interface ProductFormProps {
    onProductCreated: () => void;
    productToEdit?: any; // Using any for now to avoid strict type issues with incomplete Product interface
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export function ProductForm({ onProductCreated, productToEdit, open: controlledOpen, onOpenChange }: ProductFormProps) {
    const t = useTranslations('Products.form');
    const tGeneral = useTranslations('Products');
    const [internalOpen, setInternalOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [hasVariants, setHasVariants] = useState(false)
    const [isBilingual, setIsBilingual] = useState(false)

    // Use controlled open state if provided, otherwise internal
    const isControlled = typeof controlledOpen !== 'undefined'
    const open = isControlled ? controlledOpen : internalOpen
    const setOpen = (val: boolean) => {
        if (isControlled) {
            onOpenChange?.(val)
        } else {
            setInternalOpen(val)
        }
    }

    // Dynamic data from API
    const [suppliers, setSuppliers] = useState<{ value: string; label: string }[]>([])
    const [warehouses, setWarehouses] = useState<{ value: string; label: string }[]>([])

    const [formData, setFormData] = useState({
        name: "",
        name_ar: "",
        supplier: "",
        price: "",
        cost_price: "",
        // Tax rate removed
        // quantity managed by conditional
        quantity: "",
        auto_track_inventory: true,
        category: "",
        price_currency: "USD",
        cost_price_currency: "USD",
        description: "",
        visibility_status: VisibilityStatus.PRIVATE,

        // Right Column
        images: ["", "", ""], // Fixed 3-slot array for main product media
        item_code: "",
        barcode: "",
        barcode_format: ""
    })

    const [variants, setVariants] = useState<Variant[]>([])
    const [newVariant, setNewVariant] = useState<Variant>({ size: "", color: "", stock: "", sku: "", barcode: "", images: ["", "", ""], warehouse_id: "" })
    const [showVariantImages, setShowVariantImages] = useState(false)
    const [categoryPath, setCategoryPath] = useState<string[]>([])  // Full category hierarchy for SKU
    const [companyPrefix, setCompanyPrefix] = useState<string>('NW')  // Company prefix from settings
    const [productItemId, setProductItemId] = useState<number>(0)  // Unified Item ID for all variants

    // Fetch categories, suppliers, warehouses when dialog opens
    useEffect(() => {
        if (open) {
            // Fetch suppliers
            const token = localStorage.getItem('token');
            const headers: HeadersInit = token ? { 'Authorization': `Bearer ${token}` } : {};
            fetch(API_BASE_URL + "/suppliers/", { headers })
                .then(res => res.json())
                .then(data => {
                    if (Array.isArray(data)) {
                        setSuppliers(data.map((s: any) => ({ value: s._id, label: s.name })))
                    }
                })
                .catch(console.error)

            // Fetch warehouses
            fetch(API_BASE_URL + "/warehouses/", { headers })
                .then(res => res.json())
                .then(data => {
                    if (Array.isArray(data)) {
                        setWarehouses(data.map((w: any) => ({ value: w._id, label: w.name })))
                    }
                })
                .catch(console.error)

            // Load company settings from localStorage
            try {
                const stored = localStorage.getItem('nawa_company_settings')
                if (stored) {
                    const settings = JSON.parse(stored)
                    if (settings.sku_prefix) {
                        setCompanyPrefix(settings.sku_prefix.toUpperCase().slice(0, 2) || 'NW')
                    }
                }
            } catch (e) {
                console.error('Failed to load company settings:', e)
            }

            // Generate a unified Item ID for this product (or use existing if editing)
            if (!productToEdit) {
                setProductItemId(Math.floor(Math.random() * 999) + 1)
            }

            // Populate form if editing
            if (productToEdit) {
                setFormData({
                    name: productToEdit.name || "",
                    name_ar: productToEdit.name_ar || "",
                    supplier: productToEdit.supplier || "",
                    price: productToEdit.price?.toString() || "",
                    cost_price: productToEdit.cost_price?.toString() || "",
                    quantity: productToEdit.stock_quantity?.toString() || "",
                    auto_track_inventory: productToEdit.auto_track_inventory ?? true,
                    category: productToEdit.category || "",
                    price_currency: productToEdit.price_currency || "USD",
                    cost_price_currency: productToEdit.cost_price_currency || "USD",
                    description: productToEdit.description || "",
                    visibility_status: (productToEdit as any).visibility_status || VisibilityStatus.PRIVATE,
                    images: productToEdit.images && productToEdit.images.length > 0
                        ? [...productToEdit.images, "", "", ""].slice(0, 3)
                        : ["", "", ""],
                    item_code: productToEdit.item_code || "",
                    barcode: "",
                    barcode_format: ""
                });

                if (productToEdit.variants && productToEdit.variants.length > 0) {
                    setHasVariants(true);
                    setVariants(productToEdit.variants.map((v: any) => ({
                        size: v.size || "",
                        color: v.color || "",
                        stock: v.stock?.toString() || "0",
                        sku: v.sku || "",
                        barcode: v.barcode || "",
                        images: v.images || ["", "", ""],
                        warehouse_id: v.warehouse_id || "",
                        trackStock: v.trackStock ?? true
                    })));
                } else {
                    setHasVariants(false);
                    setVariants([]);
                }

                setIsBilingual(!!productToEdit.name_ar);
            } else {
                // Reset form for create mode
                // Note: We might want slightly different reset logic if just closing/reopening, 
                // but usually good to reset.
                setFormData({
                    name: "", name_ar: "", supplier: "", price: "", cost_price: "", quantity: "", auto_track_inventory: true, category: "", description: "", visibility_status: VisibilityStatus.PRIVATE, images: ["", "", ""], item_code: "", barcode: "", barcode_format: "", price_currency: "USD", cost_price_currency: "USD"
                })
                setVariants([]);
                setHasVariants(false);
                setIsBilingual(false);
            }
        }
    }, [open, productToEdit])

    const checkAvailability = async (type: 'sku' | 'barcode', value: string) => {
        try {
            const res = await fetch(`${API_BASE_URL}/products/check-availability?${type}=${value}`);
            const data = await res.json();
            return data.available;
        } catch (e) {
            console.error(e);
            return true; // Use with caution if offline
        }
    }

    /**
     * Generate a variant SKU using the unified product Item ID
     */
    const generateSmartSKU = async (name: string, size?: string, color?: string) => {
        // Use the full category hierarchy path from state
        const pathToUse = categoryPath.length > 0 ? categoryPath : ['uncategorized'];
        console.log('[SKU] Generating with path:', pathToUse, 'prefix:', companyPrefix, 'itemId:', productItemId);

        // Use the unified product Item ID (same for all variants)
        const sku = generateNawaSKU({
            companyPrefix: companyPrefix,
            categoryPath: pathToUse,
            itemId: productItemId || 1,
            colorName: color || 'XX',
            size: size || '',
        });

        return sku;
    }

    /**
     * Generate the product's base item_code (with XX placeholders for color/size)
     * This shows the "template" SKU when the product has variants
     */
    const generateProductItemCode = () => {
        const pathToUse = categoryPath.length > 0 ? categoryPath : ['uncategorized'];

        // Generate base SKU with XX for color and empty size
        const baseSku = generateNawaSKU({
            companyPrefix: companyPrefix,
            categoryPath: pathToUse,
            itemId: productItemId || 1,
            colorCode: 'XX',  // Placeholder indicating variants exist
            size: 'XX',       // Placeholder indicating variants exist
        });

        return baseSku;
    }

    const generateSmartBarcode = async () => {
        let attempts = 0;
        let isUnique = false;
        let code = "";

        while (!isUnique && attempts < 5) {
            // Simple 12-digit random for now, but verified unique
            code = Math.floor(Math.random() * 1000000000000).toString().padStart(12, '0');

            const localDupe = variants.some(v => v.barcode === code) || (newVariant.barcode === code);
            if (!localDupe) {
                isUnique = await checkAvailability('barcode', code);
            }
            attempts++;
        }
        return code;
    }

    const handleChange = (field: string, value: any) => {
        setFormData(prev => {
            const newData = { ...prev, [field]: value };
            return newData;
        })
    }

    const handleAddVariant = () => {
        // ... (rest of function)
        if (!newVariant.size && !newVariant.color) return;
        setVariants([...variants, newVariant])
        setNewVariant({ size: "", color: "", stock: "", sku: "", barcode: "", images: ["", "", ""], warehouse_id: "" })
    }

    const handleRemoveVariant = (index: number) => {
        setVariants(variants.filter((_, i) => i !== index))
    }

    // Auto-generate for variant input on mount/change? 
    // User requested "algorithm based on name/size/color".
    // We'll let the button trigger it to avoid overwriting user input unexpectedly.

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        // Final Validation Script: Sealed Data Check
        if (variants.length > 0) {
            for (const v of variants) {
                if (!v.barcode) {
                    alert(t('variants.errors.missingBarcode', { variant: `${v.size}/${v.color}` }));
                    setLoading(false);
                    return;
                }
                const validImages = v.images.filter(url => url.length > 0);
                if (validImages.length === 0) {
                    alert(t('variants.errors.missingImage', { variant: `${v.size}/${v.color}` }));
                    setLoading(false);
                    return;
                }
                if (!v.warehouse_id) {
                    alert(t('variants.errors.missingWarehouse', { variant: `${v.size}/${v.color}` }));
                    setLoading(false);
                    return;
                }
            }
        }

        try {
            // Calculate total stock from variants if they exist
            let totalStock = parseInt(formData.quantity) || 0;
            if (variants.length > 0) {
                totalStock = variants.reduce((sum, v) => sum + (parseInt(v.stock.toString()) || 0), 0);
            }

            // Auto-generate item_code if empty - use base SKU with XX placeholders for variants
            const itemCode = formData.item_code || generateProductItemCode();

            const payload = {
                ...formData,
                item_code: itemCode, // Use the generated or existing item_code
                price: parseFloat(formData.price) || 0,
                price_currency: formData.price_currency,
                cost_price: parseFloat(formData.cost_price) || 0,
                cost_price_currency: formData.cost_price_currency,
                stock_quantity: totalStock,
                variants: variants.map(v => ({
                    ...v,
                    stock: parseInt(v.stock.toString()) || 0
                })),
                images: formData.images.filter(img => !!img) // Send only valid images
            }

            const url = productToEdit?._id ? `${API_BASE_URL}/products/${productToEdit._id}` : API_BASE_URL + "/products/";
            const method = productToEdit?._id ? "PUT" : "POST";

            const token = localStorage.getItem('token');
            const headers: HeadersInit = {
                "Content-Type": "application/json",
            };
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const res = await fetch(url, {
                method: method,
                headers,
                body: JSON.stringify(payload),
            })

            if (res.ok) {
                setOpen(false)
                // Reset form
                setFormData({
                    name: "", name_ar: "", supplier: "", price: "", cost_price: "", quantity: "", auto_track_inventory: true, category: "", description: "", visibility_status: VisibilityStatus.PRIVATE, images: ["", "", ""], item_code: "", barcode: "", barcode_format: "", price_currency: "USD", cost_price_currency: "USD"
                })
                setVariants([]);
                setHasVariants(false);
                onProductCreated()
            } else {
                console.error("Failed to create product")
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-dark)] text-white shadow-lg hover:shadow-xl transition-all duration-200">
                    <Plus className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" /> {tGeneral('addProduct')}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[85vw] lg:max-w-[1100px] h-[90vh] flex flex-col p-0 w-full overflow-hidden bg-[var(--bg-surface)]">
                {/* Premium Header with Glassmorphism */}
                <DialogHeader className="flex flex-row items-center justify-between border-b px-6 py-4 flex-shrink-0 bg-white/90 backdrop-blur-sm z-10">
                    <div className="text-start">
                        <DialogTitle className="text-xl font-semibold tracking-tight">{productToEdit ? t('title') : t('title')}</DialogTitle>
                        <DialogDescription className="text-slate-500">{t('subtitle')}</DialogDescription>
                    </div>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto px-6 py-6">
                    <form id="product-form" onSubmit={handleSubmit} className="space-y-6 text-start">
                        <div className={cn("grid grid-cols-1 gap-6", !hasVariants && "lg:grid-cols-3")}>
                            {/* LEFT COLUMN: Main Info */}
                            <div className={cn("space-y-6", !hasVariants ? "lg:col-span-2" : "max-w-4xl mx-auto w-full")}>

                                {/* CARD: Basic Info */}
                                <div className="card-elevated p-6 space-y-5">
                                    <div className="flex items-center justify-between mb-1">
                                        <div className="flex items-center gap-2">
                                            <div className="h-8 w-1 rounded-full bg-[var(--accent-blue)]" />
                                            <h3 className="text-lg font-semibold tracking-tight text-slate-800">{t('basicInfo')}</h3>
                                        </div>
                                        {/* Visibility Segmented Control */}
                                        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                                            {[
                                                { value: VisibilityStatus.PRIVATE, label: t('visibility.private'), color: "bg-slate-500" },
                                                { value: VisibilityStatus.MARKET_READY, label: t('visibility.market'), color: "bg-blue-500" },
                                                { value: VisibilityStatus.STOREFRONT, label: t('visibility.storefront'), color: "bg-emerald-500" }
                                            ].map((status) => {
                                                const isActive = formData.visibility_status === status.value;
                                                return (
                                                    <button
                                                        key={status.value}
                                                        type="button"
                                                        onClick={() => handleChange("visibility_status", status.value)}
                                                        className={cn(
                                                            "px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 flex items-center gap-1.5",
                                                            isActive
                                                                ? "bg-white text-slate-900 shadow-sm"
                                                                : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
                                                        )}
                                                    >
                                                        <div className={cn(
                                                            "w-1.5 h-1.5 rounded-full",
                                                            isActive ? status.color : "bg-slate-300"
                                                        )} />
                                                        {status.label}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        {/* Product Name */}
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between min-h-[28px]">
                                                <Label htmlFor="name" className="text-sm font-medium text-slate-700">{t('fields.name')}</Label>
                                                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                                                    <Label htmlFor="bilingual-toggle" className="text-[11px] text-slate-400 cursor-pointer uppercase tracking-wider">{t('fields.bilingualName')}</Label>
                                                    <Switch
                                                        id="bilingual-toggle"
                                                        checked={isBilingual}
                                                        onCheckedChange={(checked) => {
                                                            setIsBilingual(checked);
                                                            if (!checked) handleChange("name_ar", "");
                                                        }}
                                                        className="scale-[0.8] origin-right toggle-premium"
                                                    />
                                                </div>
                                            </div>
                                            <Input
                                                id="name"
                                                value={formData.name}
                                                onChange={e => handleChange("name", e.target.value)}
                                                required
                                                placeholder={t('placeholders.name')}
                                                className="rounded-xl h-11 input-premium border-slate-200"
                                            />
                                        </div>
                                    </div>


                                    {/* Row 2: Arabic Name (Conditional) */}
                                    <AnimatePresence mode="wait">
                                        {isBilingual && (
                                            <motion.div
                                                key="arabic-name"
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.3, ease: "easeOut" }}
                                                className="overflow-hidden"
                                            >
                                                <div className="space-y-2 pt-1">
                                                    <Label htmlFor="name_ar" className="text-sm font-medium text-slate-700">{t('fields.name')} ({t('placeholders.nameAr')})</Label>
                                                    <Input
                                                        id="name_ar"
                                                        value={formData.name_ar}
                                                        onChange={e => handleChange("name_ar", e.target.value)}
                                                        placeholder={t('placeholders.nameAr')}
                                                        className="text-right rounded-xl input-premium border-slate-200"
                                                        dir="rtl"
                                                    />
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* Category and Supplier */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="category-select" className="text-sm font-medium text-slate-700">{t('fields.category')}</Label>
                                            <CategoryTreeSelect
                                                value={formData.category}
                                                onValueChange={v => handleChange("category", v)}
                                                onPathChange={(path) => { console.log('[SKU] Category path set:', path); setCategoryPath(path); }}
                                                placeholder={t('placeholders.selectCategory')}
                                                className="h-11"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="supplier-select" className="text-sm font-medium text-slate-700">{t('fields.supplier')}</Label>
                                            <Select value={formData.supplier} onValueChange={v => handleChange("supplier", v)}>
                                                <SelectTrigger id="supplier-select" aria-label="Select Supplier" className="rounded-xl input-premium border-slate-200">
                                                    <SelectValue placeholder={t('placeholders.selectSupplier')} />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {suppliers.map(sup => (
                                                        <SelectItem key={sup.value} value={sup.value}>{sup.label}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </div>

                                {/* CARD: Pricing */}
                                <div className="card-elevated p-6 space-y-5">
                                    <div className="flex items-center gap-2 mb-1">
                                        <div className="h-8 w-1 rounded-full bg-emerald-500" />
                                        <h3 className="text-lg font-semibold tracking-tight text-slate-800">{t('pricing')}</h3>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-2">
                                            <Label htmlFor="cost-price" className="text-sm font-medium text-slate-700">{t('fields.costPrice')}</Label>
                                            <div className="flex gap-2">
                                                <div className="flex-1">
                                                    <Input
                                                        id="cost-price"
                                                        type="number"
                                                        value={formData.cost_price}
                                                        onChange={e => handleChange("cost_price", e.target.value)}
                                                        placeholder="0.00"
                                                        aria-label="Cost Price Amount"
                                                        className="rounded-xl input-premium border-slate-200"
                                                    />
                                                </div>
                                                <div className="w-[100px]">
                                                    <Select value={formData.cost_price_currency} onValueChange={v => handleChange("cost_price_currency", v)}>
                                                        <SelectTrigger aria-label="Cost Price Currency" className="rounded-xl border-slate-200"><SelectValue /></SelectTrigger>
                                                        <SelectContent className="z-[200]">
                                                            {CURRENCIES.map(curr => (
                                                                <SelectItem key={curr.value} value={curr.value}>{curr.label}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="sale-price" className="text-sm font-medium text-slate-700">{t('fields.salePrice')}</Label>
                                            <div className="flex gap-2">
                                                <div className="flex-1">
                                                    <Input
                                                        id="sale-price"
                                                        type="number"
                                                        value={formData.price}
                                                        onChange={e => handleChange("price", e.target.value)}
                                                        required
                                                        placeholder="0.00"
                                                        aria-label="Sale Price Amount"
                                                        className="rounded-xl h-11 input-premium border-slate-200"
                                                    />
                                                </div>
                                                <div className="w-[100px]">
                                                    <Select value={formData.price_currency} onValueChange={v => handleChange("price_currency", v)}>
                                                        <SelectTrigger aria-label="Sale Price Currency" className="rounded-xl border-slate-200"><SelectValue /></SelectTrigger>
                                                        <SelectContent className="z-[200]">
                                                            {CURRENCIES.map(curr => (
                                                                <SelectItem key={curr.value} value={curr.value}>{curr.label}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* CARD: Inventory */}
                                <div className={cn(
                                    "card-elevated p-6 space-y-5 transition-all duration-300",
                                    hasVariants && "section-active"
                                )}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="h-8 w-1 rounded-full bg-amber-500" />
                                            <h3 className="text-lg font-semibold tracking-tight text-slate-800">{t('inventory')}</h3>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Label htmlFor="has-variants" className="text-sm font-medium text-slate-600">{t('variants.enable')}</Label>
                                            <Switch
                                                id="has-variants"
                                                checked={hasVariants}
                                                onCheckedChange={setHasVariants}
                                                className="toggle-premium"
                                            />
                                        </div>
                                    </div>

                                    <AnimatePresence mode="wait">
                                        {hasVariants ? (
                                            <motion.div
                                                key="variants-table"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                transition={{ duration: 0.3 }}
                                                className="space-y-4"
                                            >
                                                {/* Flexible Variant List */}
                                                <div className="space-y-3">
                                                    {/* New Variant Input */}
                                                    <div className="bg-amber-50/50 border-2 border-dashed border-amber-200 rounded-xl p-4 space-y-4">
                                                        {/* Row 1: Size, Color, Quantity, Warehouse */}
                                                        <div className="flex flex-wrap gap-3">
                                                            <div className="flex-1 min-w-[120px]">
                                                                <Label className="text-xs font-medium text-slate-500 mb-1.5 block">{t('variants.size')}</Label>
                                                                <Input
                                                                    placeholder={t('variants.placeholders.size')}
                                                                    value={newVariant.size}
                                                                    onChange={e => setNewVariant({ ...newVariant, size: e.target.value })}
                                                                    className="h-9 rounded-lg input-premium border-slate-200 bg-white"
                                                                />
                                                            </div>
                                                            <div className="flex-1 min-w-[120px]">
                                                                <Label className="text-xs font-medium text-slate-500 mb-1.5 block">{t('variants.color')}</Label>
                                                                <Input
                                                                    placeholder={t('variants.placeholders.color')}
                                                                    value={newVariant.color}
                                                                    onChange={e => setNewVariant({ ...newVariant, color: e.target.value })}
                                                                    className="h-9 rounded-lg input-premium border-slate-200 bg-white"
                                                                />
                                                            </div>
                                                            <div className="w-[90px]">
                                                                <Label className="text-xs font-medium text-slate-500 mb-1.5 block">{t('variants.quantity')}</Label>
                                                                <Input
                                                                    type="number"
                                                                    placeholder={t('variants.placeholders.quantity')}
                                                                    value={newVariant.stock}
                                                                    onChange={e => setNewVariant({ ...newVariant, stock: e.target.value })}
                                                                    className="h-9 rounded-lg border-slate-200 bg-white"
                                                                />
                                                            </div>
                                                            <div className="flex-1 min-w-[140px]">
                                                                <Label htmlFor="variant-warehouse" className="text-xs font-medium text-slate-500 mb-1.5 block">{t('variants.warehouse')}</Label>
                                                                <Select value={newVariant.warehouse_id || ""} onValueChange={v => setNewVariant({ ...newVariant, warehouse_id: v })}>
                                                                    <SelectTrigger id="variant-warehouse" aria-label="Select Variant Warehouse" className="h-9 rounded-lg border-slate-200 bg-white"><SelectValue placeholder={t('variants.placeholders.select')} /></SelectTrigger>
                                                                    <SelectContent className="z-[200]">
                                                                        {warehouses.map(w => (
                                                                            <SelectItem key={w.value} value={w.value}>{w.label}</SelectItem>
                                                                        ))}
                                                                    </SelectContent>
                                                                </Select>
                                                            </div>
                                                        </div>

                                                        {/* Row 2: SKU, Barcode */}
                                                        <div className="flex flex-wrap gap-3 items-end">
                                                            <div className="flex-1 min-w-[140px]">
                                                                <Label className="text-xs font-medium text-slate-500 mb-1.5 block">{t('variants.sku')}</Label>
                                                                <div className="relative">
                                                                    <Input
                                                                        placeholder={t('variants.placeholders.autoGen')}
                                                                        value={newVariant.sku}
                                                                        onChange={e => setNewVariant({ ...newVariant, sku: e.target.value })}
                                                                        className={cn(
                                                                            "h-9 pr-9 rounded-lg border-slate-200 bg-white",
                                                                            newVariant.sku && "border-green-400 bg-green-50"
                                                                        )}
                                                                    />
                                                                    <button
                                                                        type="button"
                                                                        onClick={async () => {
                                                                            const sku = await generateSmartSKU(formData.name, newVariant.size, newVariant.color);
                                                                            setNewVariant(prev => ({ ...prev, sku }));
                                                                        }}
                                                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-600 transition-colors"
                                                                    >
                                                                        <Settings className="h-3.5 w-3.5" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                            <div className="flex-1 min-w-[140px]">
                                                                <Label className="text-xs font-medium text-slate-500 mb-1.5 block">{t('variants.barcode')}</Label>
                                                                <div className="relative">
                                                                    <Input
                                                                        placeholder={t('variants.placeholders.scan')}
                                                                        value={newVariant.barcode}
                                                                        onChange={e => setNewVariant({ ...newVariant, barcode: e.target.value })}
                                                                        className="h-9 pr-9 rounded-lg border-slate-200 bg-white"
                                                                    />
                                                                    <button
                                                                        type="button"
                                                                        onClick={async () => {
                                                                            const code = await generateSmartBarcode();
                                                                            setNewVariant(prev => ({ ...prev, barcode: code }));
                                                                        }}
                                                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-600 transition-colors"
                                                                    >
                                                                        <ScanBarcode className="h-3.5 w-3.5" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Row 3: Images (3 slots) */}
                                                        <div className="space-y-2">
                                                            <Label className="text-xs font-medium text-slate-500 block">{t('variants.images')}</Label>
                                                            <div className="flex gap-2">
                                                                {[0, 1, 2].map((slotIdx) => {
                                                                    const hasImage = newVariant.images[slotIdx];
                                                                    return (
                                                                        <div key={slotIdx} className="relative">
                                                                            {hasImage ? (
                                                                                <div className="w-14 h-14 rounded-lg overflow-hidden border border-slate-200 relative group/img">
                                                                                    <img
                                                                                        src={newVariant.images[slotIdx]}
                                                                                        alt={`New variant image ${slotIdx + 1}`}
                                                                                        className="w-full h-full object-cover"
                                                                                    />
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => {
                                                                                            const newImages = [...newVariant.images];
                                                                                            newImages[slotIdx] = "";
                                                                                            setNewVariant({ ...newVariant, images: newImages });
                                                                                        }}
                                                                                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 hover:border-red-300 opacity-0 group-hover/img:opacity-100 transition-all shadow-sm"
                                                                                    >
                                                                                        <X className="h-3 w-3" />
                                                                                    </button>
                                                                                </div>
                                                                            ) : (
                                                                                <label className="w-14 h-14 rounded-lg border-2 border-dashed border-slate-200 bg-white flex items-center justify-center cursor-pointer hover:border-amber-400 hover:bg-amber-50/50 transition-all">
                                                                                    <Plus className="h-4 w-4 text-amber-500" />
                                                                                    <input
                                                                                        type="file"
                                                                                        accept="image/*"
                                                                                        className="hidden"
                                                                                        onChange={(e) => {
                                                                                            const file = e.target.files?.[0];
                                                                                            if (file) {
                                                                                                const reader = new FileReader();
                                                                                                reader.onloadend = () => {
                                                                                                    const nextImages = [...newVariant.images];
                                                                                                    // Ensure the array has 3 slots, filling with empty strings if needed
                                                                                                    while (nextImages.length < 3) {
                                                                                                        nextImages.push("");
                                                                                                    }
                                                                                                    nextImages[slotIdx] = reader.result as string;
                                                                                                    setNewVariant({ ...newVariant, images: nextImages });
                                                                                                };
                                                                                                reader.readAsDataURL(file);
                                                                                            }
                                                                                        }}
                                                                                    />
                                                                                </label>
                                                                            )}
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>

                                                        {/* Row 4: Track Stock + Add Button */}
                                                        <div className="flex items-center justify-between pt-2">
                                                            <div className="flex items-center gap-2">
                                                                <Checkbox
                                                                    id="variant-track-stock"
                                                                    checked={newVariant.track_stock ?? true}
                                                                    onCheckedChange={c => setNewVariant({ ...newVariant, track_stock: c === true })}
                                                                    className="rounded"
                                                                />
                                                                <Label htmlFor="variant-track-stock" className="text-sm text-slate-600">{t('variants.trackStock')}</Label>
                                                            </div>
                                                            <Button
                                                                type="button"
                                                                onClick={handleAddVariant}
                                                                className="h-9 px-5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg shadow-sm"
                                                            >
                                                                <Plus className="h-4 w-4 mr-1.5" />
                                                                {t('variants.add')}
                                                            </Button>
                                                        </div>
                                                    </div>

                                                    {/* Variant List */}
                                                    {variants.length > 0 && (
                                                        <div className="space-y-3">
                                                            {variants.map((v, idx) => (
                                                                <div key={idx} className="bg-white border border-slate-200 rounded-xl p-4 group hover:border-slate-300 hover:shadow-sm transition-all">
                                                                    <div className="flex items-start gap-4">
                                                                        {/* Inline 3-Slot Image Gallery */}
                                                                        <div className="flex-shrink-0">
                                                                            <div className="flex gap-2">
                                                                                {[0, 1, 2].map((slotIdx) => {
                                                                                    const hasImage = v.images[slotIdx];
                                                                                    return (
                                                                                        <div key={slotIdx} className="relative">
                                                                                            {hasImage ? (
                                                                                                <div className="w-14 h-14 rounded-lg overflow-hidden border border-slate-200 relative group/img">
                                                                                                    <img
                                                                                                        src={v.images[slotIdx]}
                                                                                                        alt={`Variant ${idx + 1} image ${slotIdx + 1}`}
                                                                                                        className="w-full h-full object-cover"
                                                                                                    />
                                                                                                    <button
                                                                                                        type="button"
                                                                                                        onClick={() => {
                                                                                                            const newVariants = [...variants];
                                                                                                            const nextImages = [...newVariants[idx].images];
                                                                                                            nextImages[slotIdx] = ""; // Clear slot instead of filtering to maintain index alignment
                                                                                                            newVariants[idx].images = nextImages;
                                                                                                            setVariants(newVariants);
                                                                                                        }}
                                                                                                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 hover:border-red-300 opacity-0 group-hover/img:opacity-100 transition-all shadow-sm"
                                                                                                    >
                                                                                                        <X className="h-3 w-3" />
                                                                                                    </button>
                                                                                                </div>
                                                                                            ) : (
                                                                                                <label className="w-14 h-14 rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all">
                                                                                                    <Plus className="h-4 w-4 text-blue-500" />
                                                                                                    <input
                                                                                                        type="file"
                                                                                                        accept="image/*"
                                                                                                        className="hidden"
                                                                                                        onChange={(e) => {
                                                                                                            const file = e.target.files?.[0];
                                                                                                            if (file) {
                                                                                                                const reader = new FileReader();
                                                                                                                reader.onloadend = () => {
                                                                                                                    const newVariants = [...variants];
                                                                                                                    const nextImages = [...newVariants[idx].images];
                                                                                                                    if (nextImages.length < 3) {
                                                                                                                        // Fill up to 3 if shorter, though we init with 3
                                                                                                                        while (nextImages.length < 3) nextImages.push("");
                                                                                                                    }
                                                                                                                    nextImages[slotIdx] = reader.result as string;
                                                                                                                    newVariants[idx].images = nextImages;
                                                                                                                    setVariants(newVariants);
                                                                                                                };
                                                                                                                reader.readAsDataURL(file);
                                                                                                            }
                                                                                                        }}
                                                                                                    />
                                                                                                </label>
                                                                                            )}
                                                                                        </div>
                                                                                    );
                                                                                })}
                                                                            </div>
                                                                            <p className="text-[10px] text-slate-400 mt-1.5 text-center font-medium">
                                                                                {t('variants.mediaUsed', { count: v.images.length })}
                                                                            </p>
                                                                        </div>

                                                                        {/* Variant Details */}
                                                                        <div className="flex-1 min-w-0">
                                                                            {/* Tags Row */}
                                                                            <div className="flex gap-2 mb-2">
                                                                                <span className="px-3 py-1 text-xs font-semibold bg-slate-100 text-slate-700 rounded-full">{v.size}</span>
                                                                                <span className="px-3 py-1 text-xs font-semibold bg-slate-100 text-slate-700 rounded-full">{v.color}</span>
                                                                            </div>

                                                                            {/* Details Row */}
                                                                            <div className="flex items-center gap-4 text-sm">
                                                                                <div className="flex items-center gap-1">
                                                                                    <span className="text-slate-400 text-xs">Stock:</span>
                                                                                    <span className="font-medium text-slate-700">{v.stock}</span>
                                                                                </div>
                                                                                <div className="hidden md:flex items-center gap-1">
                                                                                    <span className="text-slate-400 text-xs">SKU:</span>
                                                                                    <span className="font-mono text-xs text-slate-600 truncate max-w-[120px]">{v.sku || "—"}</span>
                                                                                </div>
                                                                                {v.barcode && (
                                                                                    <div className="hidden lg:flex items-center gap-1">
                                                                                        <span className="text-slate-400 text-xs">Barcode:</span>
                                                                                        <span className="font-mono text-xs text-slate-600">{v.barcode}</span>
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        </div>

                                                                        {/* Delete Button */}
                                                                        <Button
                                                                            type="button"
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => handleRemoveVariant(idx)}
                                                                            className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                                                                        >
                                                                            <Trash2 className="h-4 w-4" />
                                                                        </Button>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}


                                                    {/* Summary Footer */}
                                                    <div className="flex items-center justify-between pt-2 text-sm text-slate-500">
                                                        <span>
                                                            {variants.length > 0
                                                                ? <><span className="font-semibold text-slate-700">{t('variants.summary', { count: variants.length, stock: variants.reduce((acc, v) => acc + (parseInt(v.stock.toString()) || 0), 0) })}</span></>
                                                                : <span className="italic">{t('variants.noVariants')}</span>
                                                            }
                                                        </span>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                key="standard-inventory"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                transition={{ duration: 0.3 }}
                                                className="space-y-5"
                                            >
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    <div className="space-y-2 md:col-span-1">
                                                        <Label htmlFor="stock-quantity" className="text-sm font-medium text-slate-700">{t('fields.quantity')}</Label>
                                                        <Input
                                                            type="number"
                                                            value={formData.quantity}
                                                            onChange={e => handleChange("quantity", e.target.value)}
                                                            placeholder="0"
                                                            className="rounded-xl input-premium border-slate-200"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-sm font-medium text-slate-700">{t('fields.barcode')}</Label>
                                                        <div className="relative">
                                                            <Input
                                                                value={formData.barcode}
                                                                onChange={e => handleChange("barcode", e.target.value)}
                                                                placeholder={t('placeholders.scanOrGen')}
                                                                className="pr-9 rounded-xl input-premium border-slate-200"
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={async () => handleChange("barcode", await generateSmartBarcode())}
                                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[var(--accent-blue)] transition-colors"
                                                            >
                                                                <ScanBarcode className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-sm font-medium text-slate-700">{t('fields.sku')}</Label>
                                                        <div className="relative">
                                                            <Input
                                                                value={formData.item_code}
                                                                onChange={e => handleChange("item_code", e.target.value)}
                                                                placeholder={t('placeholders.genOrEnter')}
                                                                className={cn(
                                                                    "pr-9 rounded-xl input-premium border-slate-200",
                                                                    formData.item_code && "border-green-400 bg-green-50/50"
                                                                )}
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => handleChange("item_code", generateProductItemCode())}
                                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[var(--accent-blue)] transition-colors"
                                                            >
                                                                <Settings className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2 pt-2">
                                                    <Checkbox
                                                        checked={formData.auto_track_inventory}
                                                        onCheckedChange={c => handleChange("auto_track_inventory", c === true)}
                                                        className="rounded"
                                                    />
                                                    <Label className="text-sm text-slate-600">{t('fields.autoTrack')}</Label>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                {/* CARD: Description */}
                                <div className="card-elevated p-6 space-y-4">
                                    <div className="flex items-center gap-2">
                                        <div className="h-8 w-1 rounded-full bg-purple-500" />
                                        <h3 className="text-lg font-semibold tracking-tight text-slate-800">{t('fields.description')}</h3>
                                    </div>
                                    <Textarea
                                        value={formData.description}
                                        onChange={e => handleChange("description", e.target.value)}
                                        className="min-h-[140px] resize-none rounded-xl input-premium border-slate-200"
                                        placeholder={t('placeholders.enterDescription')}
                                    />
                                    <p className="text-xs text-slate-400">{t('help.description')}</p>
                                </div>
                            </div>

                            {/* RIGHT COLUMN: Media Gallery (only when no variants) */}
                            {!hasVariants && (
                                <div className="space-y-6">
                                    <div className="card-elevated p-6 space-y-4 sticky top-0">
                                        <div className="flex items-center gap-2">
                                            <div className="h-8 w-1 rounded-full bg-pink-500" />
                                            <h3 className="text-lg font-semibold tracking-tight text-slate-800">{t('media.title')}</h3>
                                        </div>

                                        <div className="space-y-4">
                                            <Label className="text-sm font-medium text-slate-700">{t('media.galleryLabel')}</Label>
                                            <div className="grid grid-cols-3 gap-3">
                                                {[0, 1, 2].map((idx) => {
                                                    const hasImage = formData.images?.[idx];
                                                    return (
                                                        <div key={idx} className="aspect-square relative group">
                                                            {hasImage ? (
                                                                <div className="absolute inset-0 rounded-xl overflow-hidden border border-slate-200 bg-white">
                                                                    <img src={hasImage} alt={`Product ${idx}`} className="w-full h-full object-cover" />
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            const next = [...formData.images];
                                                                            next[idx] = "";
                                                                            handleChange("images", next);
                                                                        }}
                                                                        className="absolute top-1.5 right-1.5 bg-white/90 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-full p-1 shadow-sm transition-all opacity-0 group-hover:opacity-100"
                                                                    >
                                                                        <X className="h-3.5 w-3.5" />
                                                                    </button>
                                                                </div>
                                                            ) : (
                                                                <label className="absolute inset-0 rounded-xl border-2 border-dashed border-slate-200 hover:border-accent-blue/50 hover:bg-slate-50 transition-all cursor-pointer flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-accent-blue">
                                                                    <ImageIcon className="h-6 w-6 opacity-50" />
                                                                    <span className="text-[10px] font-medium uppercase tracking-wider">{t('media.slot')} {idx + 1}</span>
                                                                    <input
                                                                        type="file"
                                                                        accept="image/*"
                                                                        className="hidden"
                                                                        onChange={(e) => {
                                                                            const file = e.target.files?.[0];
                                                                            if (file) {
                                                                                const reader = new FileReader();
                                                                                reader.onloadend = () => {
                                                                                    const next = [...formData.images];
                                                                                    next[idx] = reader.result as string;
                                                                                    handleChange("images", next);
                                                                                };
                                                                                reader.readAsDataURL(file);
                                                                            }
                                                                        }}
                                                                    />
                                                                </label>
                                                            )}
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                            <p className="text-xs text-slate-400 leading-relaxed">
                                                {t('media.help')}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </form>
                </div>

                <DialogFooter className="sticky bottom-0 px-6 py-4 border-t bg-white/95 backdrop-blur-sm flex-shrink-0 rtl:gap-4 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
                    <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl border-slate-300">
                        {t('cancel')}
                    </Button>
                    <Button
                        type="submit"
                        form="product-form"
                        disabled={loading}
                        className="min-w-[140px] bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-dark)] text-white rounded-xl shadow-lg hover:shadow-xl transition-all"
                    >
                        {loading ? t('saving') : t('save')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
