"use client"

import { useState } from "react"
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
import { Plus, Upload, Save, X, Trash2 } from "lucide-react"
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

interface Variant {
    size: string;
    color: string;
    stock: string; // Keep as string for input, parse to int on submit
    sku: string;
}

interface ProductFormProps {
    onProductCreated: () => void;
}

export function ProductForm({ onProductCreated }: ProductFormProps) {
    const t = useTranslations('Products.form');
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        name: "",
        is_service: false,
        supplier: "",
        price: "",
        cost_price: "",
        tax_rate: "",
        // Main quantity is now derived from variants if present, or manually set for simple products
        quantity: "",
        unit: "",
        auto_track_inventory: true,
        min_quantity: "",
        category: "",
        account: "",
        description: "",
        is_aliphia_shop: false,

        // Right Column
        image: "", // Simple URL for now
        item_site: "",
        item_code: "",
        item_type: "",
        supplier_ref: "",
        internal_ref: "",
        barcode: "",
        barcode_format: "",
        loyalty_points: ""
    })

    const [variants, setVariants] = useState<Variant[]>([])
    const [newVariant, setNewVariant] = useState<Variant>({ size: "", color: "", stock: "", sku: "" })

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }))
    }

    const handleAddVariant = () => {
        if (!newVariant.size && !newVariant.color) return; // Prevent empty variants
        setVariants([...variants, newVariant])
        setNewVariant({ size: "", color: "", stock: "", sku: "" })
    }

    const handleRemoveVariant = (index: number) => {
        setVariants(variants.filter((_, i) => i !== index))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            // Calculate total stock from variants if they exist
            let totalStock = parseInt(formData.quantity) || 0;
            if (variants.length > 0) {
                totalStock = variants.reduce((sum, v) => sum + (parseInt(v.stock) || 0), 0);
            }

            const payload = {
                ...formData,
                price: parseFloat(formData.price) || 0,
                cost_price: parseFloat(formData.cost_price) || 0,
                stock_quantity: totalStock,
                min_quantity: parseInt(formData.min_quantity) || 0,
                loyalty_points: parseInt(formData.loyalty_points) || 0,
                variants: variants.map(v => ({
                    ...v,
                    stock: parseInt(v.stock) || 0
                })),
                images: formData.image ? [formData.image] : []
            }

            const res = await fetch("http://localhost:8000/products/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            })

            if (res.ok) {
                setOpen(false)
                // Reset form
                setFormData({
                    name: "", is_service: false, supplier: "", price: "", cost_price: "", tax_rate: "", quantity: "", unit: "", auto_track_inventory: true, min_quantity: "", category: "", account: "", description: "", is_aliphia_shop: false, image: "", item_site: "", item_code: "", item_type: "", supplier_ref: "", internal_ref: "", barcode: "", barcode_format: "", loyalty_points: ""
                })
                setVariants([]);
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
                <Button>
                    <Plus className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" /> {t('subtitle').includes('*') ? t('save').replace('Save Product', 'Add Product') : 'Add Product'} {/* Fallback logic or direct string */}
                    {useTranslations('Products').raw('addProduct')}
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto w-full">
                <DialogHeader className="flex flex-row items-center justify-between border-b pb-4">
                    <div className="text-start">
                        <DialogTitle className="text-xl">{t('title')}</DialogTitle>
                        <DialogDescription>{t('subtitle')}</DialogDescription>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-8 pt-6 px-2 text-start">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* LEFT COLUMN: Main Info */}
                        <div className="lg:col-span-2 space-y-8">

                            {/* SECTION: Basic Info */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold tracking-tight">{t('basicInfo')}</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2 col-span-2">
                                        <Label htmlFor="name">{t('fields.name')}</Label>
                                        <Input id="name" value={formData.name} onChange={e => handleChange("name", e.target.value)} required placeholder={t('placeholders.name')} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>{t('fields.category')}</Label>
                                        <Select value={formData.category} onValueChange={v => handleChange("category", v)}>
                                            <SelectTrigger><SelectValue placeholder={t('placeholders.selectCategory')} /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="clothing">Clothing</SelectItem>
                                                <SelectItem value="electronics">Electronics</SelectItem>
                                                <SelectItem value="accessories">Accessories</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>{t('fields.supplier')}</Label>
                                        <Select value={formData.supplier} onValueChange={v => handleChange("supplier", v)}>
                                            <SelectTrigger><SelectValue placeholder={t('placeholders.selectSupplier')} /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="supplier1">Acme Corp</SelectItem>
                                                <SelectItem value="supplier2">Global Supplies</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="flex items-center space-x-2 pt-8 rtl:space-x-reverse">
                                        <Switch checked={formData.is_service} onCheckedChange={c => handleChange("is_service", c)} />
                                        <Label>{t('fields.isService')}</Label>
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            {/* SECTION: Pricing */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold tracking-tight">{t('pricing')}</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label>{t('fields.salePrice')}</Label>
                                        <Input type="number" value={formData.price} onChange={e => handleChange("price", e.target.value)} required placeholder="0.00" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>{t('fields.costPrice')}</Label>
                                        <Input type="number" value={formData.cost_price} onChange={e => handleChange("cost_price", e.target.value)} placeholder="0.00" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>{t('fields.taxRate')}</Label>
                                        <Select value={formData.tax_rate} onValueChange={v => handleChange("tax_rate", v)}>
                                            <SelectTrigger><SelectValue placeholder={t('placeholders.none')} /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">{t('placeholders.none')}</SelectItem>
                                                <SelectItem value="vat15">VAT 15%</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            {/* SECTION: Inventory & Variants */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold tracking-tight">{t('inventory')}</h3>

                                <div className="p-4 border rounded-lg bg-slate-50 space-y-4">
                                    <div className="font-medium text-sm text-slate-500 mb-2">{t('addFirstVariant')}</div>

                                    {/* Input Row for New Variant */}
                                    <div className="grid grid-cols-2 gap-4 items-end bg-white p-3 border rounded-md">
                                        <div className="space-y-1">
                                            <Label className="text-xs font-medium">Size</Label>
                                            <Input placeholder="e.g. Medium" value={newVariant.size} onChange={e => setNewVariant({ ...newVariant, size: e.target.value })} />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs font-medium">Color</Label>
                                            <Input placeholder="e.g. Red" value={newVariant.color} onChange={e => setNewVariant({ ...newVariant, color: e.target.value })} />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs font-medium">Stock</Label>
                                            <Input type="number" placeholder="0" value={newVariant.stock} onChange={e => setNewVariant({ ...newVariant, stock: e.target.value })} />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs font-medium">SKU</Label>
                                            <Input placeholder="Code" value={newVariant.sku} onChange={e => setNewVariant({ ...newVariant, sku: e.target.value })} />
                                        </div>
                                        <div className="col-span-2 pt-2">
                                            <Button type="button" onClick={handleAddVariant} className="w-full bg-slate-900 border-2 border-slate-900 hover:bg-white hover:text-slate-900 transition-colors">
                                                <Plus className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" /> {t('addVariant')}
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Variants List Table */}
                                    {variants.length > 0 && (
                                        <div className="rounded-md border bg-white mt-4">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead className="text-start">Size</TableHead>
                                                        <TableHead className="text-start">Color</TableHead>
                                                        <TableHead className="text-start">Stock</TableHead>
                                                        <TableHead className="text-start">SKU</TableHead>
                                                        <TableHead className="w-[50px]"></TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {variants.map((v, idx) => (
                                                        <TableRow key={idx}>
                                                            <TableCell>{v.size}</TableCell>
                                                            <TableCell>{v.color}</TableCell>
                                                            <TableCell>{v.stock}</TableCell>
                                                            <TableCell>{v.sku}</TableCell>
                                                            <TableCell>
                                                                <Button type="button" variant="ghost" size="sm" onClick={() => handleRemoveVariant(idx)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    )}
                                </div>

                                {/* General Inventory Fallback */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
                                    <div className="space-y-2">
                                        <Label>{t('fields.totalQuantity')}</Label>
                                        <Input
                                            type="number"
                                            value={variants.length > 0 ? variants.reduce((acc, v) => acc + (parseInt(v.stock) || 0), 0) : formData.quantity}
                                            onChange={e => handleChange("quantity", e.target.value)}
                                            placeholder="0"
                                            readOnly={variants.length > 0}
                                            className={variants.length > 0 ? "bg-slate-100" : ""}
                                        />
                                        {variants.length > 0 && <p className="text-[10px] text-muted-foreground">Calculated from variants</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label>{t('fields.minQuantity')}</Label>
                                        <Input type="number" value={formData.min_quantity} onChange={e => handleChange("min_quantity", e.target.value)} />
                                    </div>
                                    <div className="flex items-center space-x-2 pt-8 rtl:space-x-reverse">
                                        <Checkbox checked={formData.auto_track_inventory} onCheckedChange={c => handleChange("auto_track_inventory", c === true)} />
                                        <Label>{t('fields.autoTrack')}</Label>
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            {/* SECTION: Description */}
                            <div className="space-y-2">
                                <Label>{t('fields.description')}</Label>
                                <Textarea value={formData.description} onChange={e => handleChange("description", e.target.value)} className="min-h-[100px]" placeholder={t('placeholders.enterDescription')} />
                            </div>
                        </div>

                        {/* RIGHT COLUMN: Media & Meta */}
                        <div className="space-y-8">
                            {/* SECTION: Media */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold tracking-tight">{t('media')}</h3>
                                <div className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors">
                                    <Label className="block mb-4 font-medium w-full text-start">{t('fields.imageURL')}</Label>
                                    <Input
                                        placeholder="https://..."
                                        value={formData.image}
                                        onChange={e => handleChange("image", e.target.value)}
                                        className="mb-4"
                                    />
                                    {formData.image ? (
                                        <div className="relative w-full aspect-square bg-slate-100 rounded-md overflow-hidden border">
                                            <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                                        </div>
                                    ) : (
                                        <div className="w-full aspect-square bg-slate-50 rounded-md border flex items-center justify-center text-slate-300">
                                            <Upload className="h-12 w-12" />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <Separator />

                            {/* SECTION: Codes */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold tracking-tight">{t('identification')}</h3>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label>{t('fields.barcode')}</Label>
                                        <Input value={formData.barcode} onChange={e => handleChange("barcode", e.target.value)} placeholder={t('placeholders.scanBarcode')} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>{t('fields.sku')}</Label>
                                        <Input value={formData.item_code} onChange={e => handleChange("item_code", e.target.value)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>{t('fields.itemType')}</Label>
                                        <Select value={formData.item_type} onValueChange={v => handleChange("item_type", v)}>
                                            <SelectTrigger><SelectValue placeholder={t('placeholders.selectType')} /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="inventory">Inventory</SelectItem>
                                                <SelectItem value="non_inventory">Non-Inventory</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="sticky bottom-0 bg-white/80 backdrop-blur-sm pt-4 border-t mt-8 pb-2 rtl:grid rtl:grid-cols-2 rtl:gap-4 lg:rtl:block">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            {t('cancel')}
                        </Button>
                        <Button type="submit" disabled={loading} className="min-w-[120px]">
                            {loading ? t('saving') : t('save')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
