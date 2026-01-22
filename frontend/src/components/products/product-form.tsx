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
import { Plus, Upload, Save, X } from "lucide-react"

interface ProductFormProps {
    onProductCreated: () => void;
}

export function ProductForm({ onProductCreated }: ProductFormProps) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        name: "",
        is_service: false,
        supplier: "",
        price: "",
        cost_price: "",
        tax_rate: "",
        quantity: "",
        unit: "",
        auto_track_inventory: true,
        min_quantity: "",
        category: "",
        account: "",
        description: "",
        is_aliphia_shop: false,

        // Right Column
        image: "",
        item_site: "",
        item_code: "",
        item_type: "",
        supplier_ref: "",
        internal_ref: "",
        barcode: "",
        barcode_format: "",
        loyalty_points: ""
    })

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const payload = {
                ...formData,
                price: parseFloat(formData.price) || 0,
                cost_price: parseFloat(formData.cost_price) || 0,
                stock_quantity: parseInt(formData.quantity) || 0,
                min_quantity: parseInt(formData.min_quantity) || 0,
                loyalty_points: parseInt(formData.loyalty_points) || 0,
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
                setFormData({
                    name: "", is_service: false, supplier: "", price: "", cost_price: "", tax_rate: "", quantity: "", unit: "", auto_track_inventory: true, min_quantity: "", category: "", account: "", description: "", is_aliphia_shop: false, image: "", item_site: "", item_code: "", item_type: "", supplier_ref: "", internal_ref: "", barcode: "", barcode_format: "", loyalty_points: ""
                })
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
                    <Plus className="mr-2 h-4 w-4" /> Add Product
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
                <DialogHeader className="flex flex-row items-center justify-between border-b pb-4">
                    <div>
                        <DialogTitle>Product Form</DialogTitle>
                        <DialogDescription>Enter a Product or Service details.</DialogDescription>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Left Column */}
                        <div className="space-y-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="name" className="text-right">Product Name</Label>
                                <Input id="name" value={formData.name} onChange={e => handleChange("name", e.target.value)} className="col-span-3" required />
                            </div>

                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label className="text-right">Is a Service:</Label>
                                <div className="col-span-3 flex items-center space-x-2">
                                    <Switch checked={formData.is_service} onCheckedChange={c => handleChange("is_service", c)} />
                                    <span className="text-sm text-muted-foreground">{formData.is_service ? "Yes" : "No"}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label className="text-right">Supplier:</Label>
                                <div className="col-span-3">
                                    <Select value={formData.supplier} onValueChange={v => handleChange("supplier", v)}>
                                        <SelectTrigger><SelectValue placeholder="Select Supplier" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="supplier1">Acme Corp</SelectItem>
                                            <SelectItem value="supplier2">Global Supplies</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label className="text-right">Cost Price:</Label>
                                <div className="col-span-3 flex items-center space-x-2">
                                    <Input type="number" value={formData.cost_price} onChange={e => handleChange("cost_price", e.target.value)} />
                                    <span className="bg-muted px-3 py-2 rounded-md text-sm border">IQD</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label className="text-right">Sale's Price:</Label>
                                <div className="col-span-3 flex items-center space-x-2">
                                    <Input type="number" value={formData.price} onChange={e => handleChange("price", e.target.value)} required />
                                    <span className="bg-muted px-3 py-2 rounded-md text-sm border">IQD</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label className="text-right">Tax Rate:</Label>
                                <div className="col-span-3">
                                    <Select value={formData.tax_rate} onValueChange={v => handleChange("tax_rate", v)}>
                                        <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">None</SelectItem>
                                            <SelectItem value="vat15">VAT 15%</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label className="text-right">Quantity:</Label>
                                <div className="col-span-3 flex space-x-2">
                                    <Input type="number" className="w-24" value={formData.quantity} onChange={e => handleChange("quantity", e.target.value)} placeholder="0" />
                                    <Label className="flex items-center">Unit:</Label>
                                    <Input className="w-24" value={formData.unit} onChange={e => handleChange("unit", e.target.value)} />
                                </div>
                            </div>

                            <div className="grid grid-cols-4 items-center gap-4">
                                <div className="col-start-2 col-span-3 flex items-center space-x-2">
                                    <Checkbox checked={formData.auto_track_inventory} onCheckedChange={c => handleChange("auto_track_inventory", c === true)} />
                                    <Label>Auto Track Inventory Quantity</Label>
                                </div>
                            </div>

                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label className="text-right">Min Quantity:</Label>
                                <Input type="number" value={formData.min_quantity} onChange={e => handleChange("min_quantity", e.target.value)} className="col-span-3" />
                            </div>

                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label className="text-right">Category:</Label>
                                <div className="col-span-3">
                                    <Select value={formData.category} onValueChange={v => handleChange("category", v)}>
                                        <SelectTrigger><SelectValue placeholder="Select Category" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="clothing">Clothing</SelectItem>
                                            <SelectItem value="electronics">Electronics</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label className="text-right">Account:</Label>
                                <div className="col-span-3">
                                    <Select value={formData.account} onValueChange={v => handleChange("account", v)}>
                                        <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="sales">Sales Account</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-4 items-start gap-4">
                                <Label className="text-right mt-2">Description:</Label>
                                <Textarea value={formData.description} onChange={e => handleChange("description", e.target.value)} className="col-span-3 min-h-[80px]" placeholder="Enter the description" />
                            </div>

                            <div className="grid grid-cols-4 items-center gap-4 pt-4 border-t">
                                <Label className="text-right font-medium">Online Shop Sync:</Label>
                                <div className="col-span-3 flex items-center space-x-2">
                                    <Switch checked={formData.is_aliphia_shop} onCheckedChange={c => handleChange("is_aliphia_shop", c)} />
                                    <span className="text-sm text-muted-foreground">{formData.is_aliphia_shop ? "Active" : "Inactive"}</span>
                                </div>
                            </div>
                        </div>

                        {/* Right Column */}
                        <div className="space-y-4">
                            <div className="border rounded-md p-4 mb-4">
                                <Label className="block mb-2 font-medium">Product Image</Label>
                                <Button type="button" variant="outline" className="w-full h-24 flex flex-col items-center justify-center border-dashed">
                                    <Upload className="h-6 w-6 mb-2 text-muted-foreground" />
                                    Upload Files
                                </Button>
                                <p className="text-xs text-muted-foreground mt-2">
                                    Max size image allowed is 7MB. Image formats supported: GIF, PNG, JPEG, BMP, PDF.
                                </p>
                            </div>

                            <div className="grid grid-cols-3 items-center gap-4">
                                <Label className="text-right">Item Site:</Label>
                                <div className="col-span-2">
                                    <Select value={formData.item_site} onValueChange={v => handleChange("item_site", v)}>
                                        <SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="site1">Main Warehouse</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 items-center gap-4">
                                <Label className="text-right">Item Code:</Label>
                                <Input value={formData.item_code} onChange={e => handleChange("item_code", e.target.value)} className="col-span-2" />
                            </div>

                            <div className="grid grid-cols-3 items-center gap-4">
                                <Label className="text-right">Item Type:</Label>
                                <div className="col-span-2">
                                    <Select value={formData.item_type} onValueChange={v => handleChange("item_type", v)}>
                                        <SelectTrigger><SelectValue placeholder="" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="inventory">Inventory</SelectItem>
                                            <SelectItem value="non_inventory">Non-Inventory</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="h-4"></div> {/* Spacer */}

                            <div className="grid grid-cols-3 items-center gap-4">
                                <Label className="text-right text-sm text-muted-foreground">Supplier Ref:</Label>
                                <Input value={formData.supplier_ref} onChange={e => handleChange("supplier_ref", e.target.value)} className="col-span-2" placeholder="Optional" />
                            </div>
                            <div className="grid grid-cols-3 items-center gap-4">
                                <Label className="text-right text-sm text-muted-foreground">Internal Ref:</Label>
                                <Input value={formData.internal_ref} onChange={e => handleChange("internal_ref", e.target.value)} className="col-span-2" placeholder="Optional" />
                            </div>

                            <div className="grid grid-cols-3 items-center gap-4">
                                <Label className="text-right">Barcode:</Label>
                                <Input value={formData.barcode} onChange={e => handleChange("barcode", e.target.value)} className="col-span-2" placeholder="Optional" />
                            </div>

                            <div className="grid grid-cols-3 items-center gap-4">
                                <Label className="text-right">Barcode Format:</Label>
                                <div className="col-span-2">
                                    <Select value={formData.barcode_format} onValueChange={v => handleChange("barcode_format", v)}>
                                        <SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="code128">Code 128</SelectItem>
                                            <SelectItem value="ean13">EAN-13</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 items-center gap-4">
                                <Label className="text-right">Loyalty Points:</Label>
                                <Input type="number" value={formData.loyalty_points} onChange={e => handleChange("loyalty_points", e.target.value)} className="col-span-2" placeholder="Optional" />
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="sticky bottom-0 bg-background pt-4 border-t mt-8">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            <X className="mr-2 h-4 w-4" /> Cancel
                        </Button>
                        <Button type="submit" disabled={loading} className="bg-slate-900 text-white hover:bg-slate-800">
                            <Save className="mr-2 h-4 w-4" /> {loading ? "Saving..." : "Save"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
