"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import { useTranslations } from "next-intl"
import { API_BASE_URL } from "@/lib/api-config";

interface Category {
    _id: string;
    name: string;
    parent_id?: string;
    description?: string;
}

interface CategoryDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    category?: Category; // specific category to edit
    parent?: Category; // specific parent to add child to
    categories: Category[]; // all categories for parent selection
    onSave: () => void;
}

export function CategoryDialog({ open, onOpenChange, category, parent, categories, onSave }: CategoryDialogProps) {
    const t = useTranslations('Inventory.categoryDialog')
    const [name, setName] = useState("")
    const [parentId, setParentId] = useState<string>("none")
    const [description, setDescription] = useState("")
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (open) {
            if (category) {
                setName(category.name)
                setParentId(category.parent_id || "none")
                setDescription(category.description || "")
            } else {
                setName("")
                setParentId(parent ? parent._id : "none")
                setDescription("")
            }
        }
    }, [open, category, parent])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        const payload = {
            name,
            parent_id: parentId === "none" ? null : parentId,
            description
        }

        try {
            const url = category
                ? `${API_BASE_URL}/categories/${category._id}`
                : API_BASE_URL + "/categories/";

            const method = category ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })

            if (res.ok) {
                onSave();
                onOpenChange(false);
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{category ? t('editTitle') : t('addTitle')}</DialogTitle>
                    <DialogDescription>
                        {category ? t('editDesc') : t('addDesc')}
                    </DialogDescription>
                </DialogHeader>
                <form id="category-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label>{t('name')}</Label>
                        <Input value={name} onChange={e => setName(e.target.value)} required placeholder={t('placeholder')} />
                    </div>
                    <div className="space-y-2">
                        <Label>{t('parent')}</Label>
                        <Select value={parentId} onValueChange={setParentId}>
                            <SelectTrigger>
                                <SelectValue placeholder={t('selectParent')} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">{t('none')}</SelectItem>
                                {categories
                                    .filter(c => c._id !== category?._id) // Prevent self-parenting
                                    .map(c => (
                                        <SelectItem key={c._id} value={c._id}>
                                            {c.name}
                                        </SelectItem>
                                    ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>{t('description')}</Label>
                        <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder={t('description') + "..."} />
                    </div>
                </form>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>{t('cancel')}</Button>
                    <Button type="submit" form="category-form" disabled={loading}>
                        {loading ? t('saving') : t('save')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
