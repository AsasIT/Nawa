"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Building2, User, Phone, Mail, Globe, Save, Plus, Star, Upload, FileText } from "lucide-react"
import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import { SocialRepeater, SocialLink } from "./social-repeater"
import { LocationPicker, Coordinates } from "./location-picker"
import { API_BASE_URL } from "@/lib/api-config";

interface SupplierFormProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: () => void
    supplierToEdit?: any
}

export function SupplierForm({ open, onOpenChange, onSuccess, supplierToEdit }: SupplierFormProps) {
    const t = useTranslations('Inventory.suppliers') // You might need to add these keys to en.json/ar.json
    const [loading, setLoading] = useState(false)
    const [isBilingual, setIsBilingual] = useState(false)

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        name_ar: "",
        status: "active",
        rating: 0,
        contact_name: "",
        email: "",
        phone: "",
        social_links: [] as SocialLink[],
        location: null as Coordinates | null,
        address: "",
        documents: [] as string[],
        notes: "",
        // Legacy/Optional kept for data structure but hidden from UI mostly
        currency: "USD"
    })

    useEffect(() => {
        if (open) {
            if (supplierToEdit) {
                setFormData({
                    name: supplierToEdit.name || "",
                    name_ar: supplierToEdit.name_ar || "",
                    status: supplierToEdit.status || "active",
                    rating: supplierToEdit.rating || 0,
                    contact_name: supplierToEdit.contact_name || "",
                    email: supplierToEdit.email || "",
                    phone: supplierToEdit.phone || "",
                    social_links: supplierToEdit.social_links || [],
                    location: supplierToEdit.location ? { latitude: supplierToEdit.location.latitude, longitude: supplierToEdit.location.longitude } : null,
                    address: supplierToEdit.location?.address || supplierToEdit.address || "", // Handle migration/fallback
                    documents: supplierToEdit.documents || [],
                    notes: supplierToEdit.notes || "",
                    currency: supplierToEdit.currency || "USD"
                })
                setIsBilingual(!!supplierToEdit.name_ar)
            } else {
                // Reset
                setFormData({
                    name: "", name_ar: "", status: "active", rating: 0,
                    contact_name: "", email: "", phone: "",
                    social_links: [], location: null, address: "",
                    documents: [], notes: "", currency: "USD"
                })
                setIsBilingual(false)
            }
        }
    }, [open, supplierToEdit])

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }))
    }

    const handleSubmit = async (e: React.FormEvent, addAnother = false) => {
        e.preventDefault()
        setLoading(true)

        try {
            const url = supplierToEdit ? `${API_BASE_URL}/suppliers/${supplierToEdit._id}` : API_BASE_URL + "/suppliers/"
            const method = supplierToEdit ? "PUT" : "POST"

            // Construct payload matching new backend model
            const payload = {
                ...formData,
                location: formData.location ? { ...formData.location, address: formData.address } : (formData.address ? { address: formData.address } : null)
            }

            const token = localStorage.getItem('token');
            const headers: HeadersInit = { "Content-Type": "application/json" };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const res = await fetch(url, {
                method,
                headers,
                body: JSON.stringify(payload)
            })

            if (res.ok) {
                onSuccess()
                if (addAnother) {
                    // Reset form but keep dialog open
                    setFormData({
                        name: "", name_ar: "", status: "active", rating: 0,
                        contact_name: "", email: "", phone: "",
                        social_links: [], location: null, address: "",
                        documents: [], notes: "", currency: "USD"
                    })
                    setIsBilingual(false)
                } else {
                    onOpenChange(false)
                }
            } else {
                console.error("Failed to save supplier")
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[700px] bg-[#F9FAFB] p-0 overflow-hidden text-start">
                <DialogHeader className="bg-white px-6 py-4 border-b border-slate-100 flex flex-row items-center justify-between">
                    <div>
                        <DialogTitle className="flex items-center gap-2 text-xl font-bold text-slate-800">
                            <Building2 className="h-5 w-5 text-blue-600" />
                            {supplierToEdit ? "Edit Supplier" : "New Supplier Profile"}
                        </DialogTitle>
                        <DialogDescription className="mt-1">
                            Manage global procurement details.
                        </DialogDescription>
                    </div>
                    {/* Reliability Rating */}
                    <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={() => handleChange('rating', star)}
                                className={cn(
                                    "transition-colors",
                                    formData.rating >= star ? "text-amber-400 fill-amber-400" : "text-slate-300 hover:text-amber-200"
                                )}
                            >
                                <Star className={cn("h-4 w-4", formData.rating >= star && "fill-current")} />
                            </button>
                        ))}
                    </div>
                </DialogHeader>

                <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">

                    {/* CARD 1: Basic Info */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-5">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                <span className="w-1.5 h-4 bg-blue-500 rounded-full" />
                                Basic Information
                            </h3>
                            <div className="flex items-center gap-2">
                                <Label htmlFor="status-toggle" className="text-xs font-medium text-slate-500">Active Status</Label>
                                <Switch
                                    id="status-toggle"
                                    checked={formData.status === 'active'}
                                    onCheckedChange={c => handleChange('status', c ? 'active' : 'inactive')}
                                    className="scale-90"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <Label className="text-xs font-medium text-slate-700">Company Name</Label>
                                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => setIsBilingual(!isBilingual)}>
                                        <Globe className="h-3 w-3 text-slate-400" />
                                        <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wide hover:text-blue-600 transition-colors">
                                            {isBilingual ? "Hide Arabic" : "Add Arabic Name"}
                                        </span>
                                    </div>
                                </div>
                                <Input
                                    value={formData.name}
                                    onChange={e => handleChange('name', e.target.value)}
                                    placeholder="e.g. Istanbul Fabrics Co."
                                    className="h-10 font-medium"
                                />
                                {isBilingual && (
                                    <Input
                                        value={formData.name_ar}
                                        onChange={e => handleChange('name_ar', e.target.value)}
                                        placeholder="الاسم بالعربية"
                                        className="h-10 font-medium text-right mt-2"
                                        dir="rtl"
                                    />
                                )}
                            </div>

                            {/* Removed Category and Code inputs as requested */}
                        </div>
                    </div>

                    {/* CARD 2: Dynamic Contact Hub */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-5">
                        <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                            <span className="w-1.5 h-4 bg-emerald-500 rounded-full" />
                            Contact & Social Hub
                        </h3>

                        <div className="space-y-3">
                            {/* Static Row: Primary Contact */}
                            <div className="grid grid-cols-[160px_1fr_auto] gap-3 items-center group">
                                <Label className="text-xs font-medium text-slate-700 flex items-center gap-2">
                                    <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                                        <User className="h-4 w-4" />
                                    </div>
                                    Primary Contact
                                </Label>
                                <Input
                                    value={formData.contact_name}
                                    onChange={e => handleChange('contact_name', e.target.value)}
                                    className="h-11 border-slate-200 focus:border-blue-500"
                                    placeholder="Manager Name"
                                />
                                <div className="w-11" /> {/* Spacer for alignment with delete buttons */}
                            </div>

                            {/* Static Row: Phone */}
                            <div className="grid grid-cols-[160px_1fr_auto] gap-3 items-center group">
                                <Label className="text-xs font-medium text-slate-700 flex items-center gap-2">
                                    <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                                        <Phone className="h-4 w-4" />
                                    </div>
                                    Phone Number
                                </Label>
                                <Input
                                    value={formData.phone}
                                    onChange={e => handleChange('phone', e.target.value)}
                                    placeholder="+964..."
                                    className="h-11 border-slate-200 focus:border-blue-500"
                                />
                                <div className="w-11" />
                            </div>

                            {/* Static Row: Email */}
                            <div className="grid grid-cols-[160px_1fr_auto] gap-3 items-center group">
                                <Label className="text-xs font-medium text-slate-700 flex items-center gap-2">
                                    <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                                        <Mail className="h-4 w-4" />
                                    </div>
                                    Email Address
                                </Label>
                                <Input
                                    value={formData.email}
                                    onChange={e => handleChange('email', e.target.value)}
                                    className="h-11 border-slate-200 focus:border-blue-500"
                                    placeholder="info@company.com"
                                />
                                <div className="w-11" />
                            </div>

                            {/* Dynamic Repeater */}
                            <SocialRepeater
                                value={formData.social_links}
                                onChange={(val) => handleChange('social_links', val)}
                            />
                        </div>
                    </div>

                    {/* CARD 3: Location & Docs */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-5">
                        <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                            <span className="w-1.5 h-4 bg-amber-500 rounded-full" />
                            Location & Documents
                        </h3>

                        <div className="space-y-6">
                            {/* Location Picker */}
                            <LocationPicker
                                address={formData.address}
                                location={formData.location}
                                onAddressChange={(val) => handleChange('address', val)}
                                onLocationChange={(val) => handleChange('location', val)}
                            />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <Label className="text-xs font-medium text-slate-700">Internal Notes</Label>
                                    <Textarea
                                        value={formData.notes}
                                        onChange={e => handleChange('notes', e.target.value)}
                                        className="min-h-[100px]"
                                        placeholder="Private procurement notes..."
                                    />
                                </div>

                                {/* Document Vault (Mock UI) */}
                                <div className="space-y-2">
                                    <Label className="text-xs font-medium text-slate-700">Document Vault</Label>
                                    <div className="border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 min-h-[100px] flex flex-col items-center justify-center text-slate-400 hover:border-blue-400 hover:bg-blue-50/10 transition-all cursor-pointer group">
                                        <div className="p-3 rounded-full bg-white shadow-sm mb-2 group-hover:scale-110 transition-transform">
                                            <Upload className="h-5 w-5 text-slate-300 group-hover:text-blue-500" />
                                        </div>
                                        <span className="text-xs font-medium group-hover:text-blue-600">Click to upload documents</span>
                                        <span className="text-[10px] text-slate-300 mt-0.5">PDF, PNG, JPG (Max 5MB)</span>
                                    </div>
                                    {/* List mock */}
                                    {formData.documents.length > 0 && (
                                        <div className="space-y-1">
                                            {formData.documents.map((doc, i) => (
                                                <div key={i} className="flex items-center gap-2 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-100">
                                                    <FileText className="h-3 w-3" /> Document
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                <DialogFooter className="bg-white border-t border-slate-100 p-4 gap-2">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    {!supplierToEdit && (
                        <Button variant="outline" onClick={(e) => handleSubmit(e, true)} className="text-blue-600 border-blue-200 bg-blue-50 hover:bg-blue-100">
                            <Plus className="mr-2 h-4 w-4" /> Save & Add Another
                        </Button>
                    )}
                    <Button onClick={(e) => handleSubmit(e, false)} className="min-w-[120px]">
                        <Save className="mr-2 h-4 w-4" /> {supplierToEdit ? "Save Changes" : "Save Supplier"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
