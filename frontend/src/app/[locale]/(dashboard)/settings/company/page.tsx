"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Building2, Save, Sparkles, Globe, Phone, Mail, MapPin, Hash } from "lucide-react"
import { useTranslations } from "next-intl"
import { API_BASE_URL } from "@/lib/api-config";

interface CompanySettings {
    name: string
    name_ar: string
    description: string
    description_ar: string
    sku_prefix: string
    phone: string
    email: string
    website: string
    address: string
    address_ar: string
    logo_url: string
    currency: string
    tax_number: string
}

const defaultSettings: CompanySettings = {
    name: "",
    name_ar: "",
    description: "",
    description_ar: "",
    sku_prefix: "NW",
    phone: "",
    email: "",
    website: "",
    address: "",
    address_ar: "",
    logo_url: "",
    currency: "USD",
    tax_number: "",
}

export default function CompanySettingsPage() {
    const t = useTranslations('Settings')
    const [settings, setSettings] = useState<CompanySettings>(defaultSettings)
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)

    // Load settings from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem('nawa_company_settings')
        if (stored) {
            try {
                setSettings(JSON.parse(stored))
            } catch (e) {
                console.error('Failed to parse settings:', e)
            }
        }
    }, [])

    const handleChange = (field: keyof CompanySettings, value: string) => {
        setSettings(prev => ({ ...prev, [field]: value }))
        setSaved(false)
    }

    const handleSave = async () => {
        setSaving(true)
        try {
            // Save to localStorage
            localStorage.setItem('nawa_company_settings', JSON.stringify(settings))

            // TODO: Also save to backend
            // await fetch('http://localhost:8000/settings/company', {
            //     method: 'PUT',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(settings)
            // })

            setSaved(true)
            setTimeout(() => setSaved(false), 3000)
        } catch (e) {
            console.error('Failed to save settings:', e)
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="p-6 max-w-4xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <div className="flex items-center gap-3 mb-2">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                        <Building2 className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">{t('company.title')}</h1>
                        <p className="text-sm text-slate-500">{t('company.subtitle')}</p>
                    </div>
                </div>
            </motion.div>

            <div className="space-y-6">
                {/* Business Identity */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="card-elevated p-6 space-y-4"
                >
                    <div className="flex items-center gap-2 mb-4">
                        <div className="h-8 w-1 rounded-full bg-blue-500" />
                        <h2 className="text-lg font-semibold text-slate-800">{t('company.identity.title')}</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-slate-700">{t('company.identity.nameEn')}</Label>
                            <Input
                                value={settings.name}
                                onChange={e => handleChange('name', e.target.value)}
                                placeholder={t('company.placeholders.name')}
                                className="rounded-xl"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-slate-700">{t('company.identity.nameAr')}</Label>
                            <Input
                                dir="rtl"
                                value={settings.name_ar}
                                onChange={e => handleChange('name_ar', e.target.value)}
                                placeholder={t('company.placeholders.nameAr')}
                                className="rounded-xl"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-slate-700">{t('company.identity.descEn')}</Label>
                            <Textarea
                                value={settings.description}
                                onChange={e => handleChange('description', e.target.value)}
                                placeholder={t('company.placeholders.desc')}
                                className="rounded-xl min-h-[80px]"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-slate-700">{t('company.identity.descAr')}</Label>
                            <Textarea
                                dir="rtl"
                                value={settings.description_ar}
                                onChange={e => handleChange('description_ar', e.target.value)}
                                placeholder={t('company.placeholders.descAr')}
                                className="rounded-xl min-h-[80px]"
                            />
                        </div>
                    </div>
                </motion.div>

                {/* SKU Configuration */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="card-elevated p-6 space-y-4"
                >
                    <div className="flex items-center gap-2 mb-4">
                        <div className="h-8 w-1 rounded-full bg-amber-500" />
                        <h2 className="text-lg font-semibold text-slate-800">{t('company.sku.title')}</h2>
                        <Sparkles className="h-4 w-4 text-amber-500" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                                <Hash className="h-4 w-4 text-slate-400" />
                                {t('company.sku.prefix')}
                            </Label>
                            <Input
                                value={settings.sku_prefix}
                                onChange={e => handleChange('sku_prefix', e.target.value.toUpperCase().slice(0, 2))}
                                placeholder="NW"
                                maxLength={2}
                                className="rounded-xl font-mono text-lg tracking-wider uppercase"
                            />
                            <p className="text-xs text-slate-500">
                                {t('company.sku.prefixDesc')} <span className="font-mono bg-slate-100 px-1 rounded">{settings.sku_prefix || 'NW'}CLWIDR001RD</span>
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-slate-700">{t('company.sku.tax')}</Label>
                            <Input
                                value={settings.tax_number}
                                onChange={e => handleChange('tax_number', e.target.value)}
                                placeholder={t('company.placeholders.tax')}
                                className="rounded-xl"
                            />
                        </div>
                    </div>
                </motion.div>

                {/* Contact Information */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="card-elevated p-6 space-y-4"
                >
                    <div className="flex items-center gap-2 mb-4">
                        <div className="h-8 w-1 rounded-full bg-green-500" />
                        <h2 className="text-lg font-semibold text-slate-800">{t('company.contact.title')}</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                                <Phone className="h-4 w-4 text-slate-400" />
                                {t('company.contact.phone')}
                            </Label>
                            <Input
                                value={settings.phone}
                                onChange={e => handleChange('phone', e.target.value)}
                                placeholder={t('company.placeholders.phone')}
                                className="rounded-xl"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                                <Mail className="h-4 w-4 text-slate-400" />
                                {t('company.contact.email')}
                            </Label>
                            <Input
                                type="email"
                                value={settings.email}
                                onChange={e => handleChange('email', e.target.value)}
                                placeholder={t('company.placeholders.email')}
                                className="rounded-xl"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                                <Globe className="h-4 w-4 text-slate-400" />
                                {t('company.contact.website')}
                            </Label>
                            <Input
                                value={settings.website}
                                onChange={e => handleChange('website', e.target.value)}
                                placeholder={t('company.placeholders.website')}
                                className="rounded-xl"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-slate-400" />
                                {t('company.contact.addrEn')}
                            </Label>
                            <Textarea
                                value={settings.address}
                                onChange={e => handleChange('address', e.target.value)}
                                placeholder={t('company.placeholders.addr')}
                                className="rounded-xl min-h-[60px]"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-slate-400" />
                                {t('company.contact.addrAr')}
                            </Label>
                            <Textarea
                                dir="rtl"
                                value={settings.address_ar}
                                onChange={e => handleChange('address_ar', e.target.value)}
                                placeholder={t('company.placeholders.addrAr')}
                                className="rounded-xl min-h-[60px]"
                            />
                        </div>
                    </div>
                </motion.div>

                {/* Save Button */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex justify-end gap-3"
                >
                    {saved && (
                        <span className="text-green-600 text-sm flex items-center gap-1">
                            <Sparkles className="h-4 w-4" />
                            {t('company.saved')}
                        </span>
                    )}
                    <Button
                        onClick={handleSave}
                        disabled={saving}
                        className="bg-[var(--accent-blue)] hover:bg-[var(--accent-blue-dark)] text-white rounded-xl shadow-lg px-6"
                    >
                        <Save className="h-4 w-4 mr-2" />
                        {saving ? t('company.saving') : t('company.save')}
                    </Button>
                </motion.div>
            </div>
        </div>
    )
}
