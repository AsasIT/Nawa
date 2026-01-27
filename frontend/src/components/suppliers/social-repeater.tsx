"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, X, Globe, Phone, Facebook, Instagram, Linkedin, MessageCircle, Twitter } from "lucide-react"
import { cn } from "@/lib/utils"

export interface SocialLink {
    platform: string
    url: string
}

interface SocialRepeaterProps {
    value: SocialLink[]
    onChange: (value: SocialLink[]) => void
}

const PLATFORMS = [
    { value: "whatsapp", label: "WhatsApp", icon: MessageCircle, color: "text-[#25D366]", placeholder: "+964..." },
    { value: "wechat", label: "WeChat", icon: MessageCircle, color: "text-[#07C160]", placeholder: "WeChat ID" },
    { value: "facebook", label: "Facebook", icon: Facebook, color: "text-[#1877F2]", placeholder: "Page URL or ID" },
    { value: "instagram", label: "Instagram", icon: Instagram, color: "text-[#E4405F]", placeholder: "@username" },
    { value: "youtube", label: "YouTube", icon: Globe, color: "text-[#FF0000]", placeholder: "Channel URL" },
    { value: "linkedin", label: "LinkedIn", icon: Linkedin, color: "text-[#0A66C2]", placeholder: "Profile URL" },
    { value: "tiktok", label: "TikTok", icon: Globe, color: "text-[#000000]", placeholder: "@username" },
    { value: "telegram", label: "Telegram", icon: Globe, color: "text-[#26A5E4]", placeholder: "@username" },
    { value: "website", label: "Website", icon: Globe, color: "text-slate-500", placeholder: "https://..." }
]

export function SocialRepeater({ value = [], onChange }: SocialRepeaterProps) {

    const addLink = () => {
        onChange([...value, { platform: "whatsapp", url: "" }])
    }

    const removeLink = (index: number) => {
        const newValue = [...value]
        newValue.splice(index, 1)
        onChange(newValue)
    }

    const updateLink = (index: number, field: keyof SocialLink, val: string) => {
        const newValue = [...value]
        newValue[index] = { ...newValue[index], [field]: val }
        onChange(newValue)
    }

    return (
        <div className="space-y-3 w-full">
            {value.map((link, index) => {
                const platformConfig = PLATFORMS.find(p => p.value === link.platform) || PLATFORMS[0]
                const Icon = platformConfig.icon

                return (
                    <div key={index} className="grid grid-cols-[160px_1fr_auto] gap-3 items-center animate-scale-in group">
                        {/* Column 1: Platform Selector */}
                        <div className="w-full">
                            <Select
                                value={link.platform}
                                onValueChange={(v) => updateLink(index, 'platform', v)}
                            >
                                <SelectTrigger className="h-11 bg-white border-slate-200 focus:ring-0 focus:border-blue-500">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <Icon className={cn("h-4 w-4 flex-shrink-0", platformConfig.color)} />
                                        <SelectValue />
                                    </div>
                                </SelectTrigger>
                                <SelectContent>
                                    {PLATFORMS.map(p => (
                                        <SelectItem key={p.value} value={p.value}>
                                            <div className="flex items-center gap-2">
                                                <p.icon className={cn("h-4 w-4", p.color)} />
                                                {p.label}
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Column 2: URL Input */}
                        <div className="w-full">
                            <Input
                                value={link.url}
                                onChange={(e) => updateLink(index, 'url', e.target.value)}
                                placeholder={platformConfig.placeholder}
                                className="h-11 border-slate-200 focus:border-blue-500 w-full"
                            />
                        </div>

                        {/* Column 3: Remove Button */}
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeLink(index)}
                            className="h-11 w-11 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                )
            })}

            <div className="grid grid-cols-[160px_1fr_auto] gap-3">
                <Button
                    type="button"
                    variant="outline"
                    onClick={addLink}
                    className="col-start-1 h-11 border-dashed border-slate-300 text-slate-600 hover:text-blue-600 hover:border-blue-400 hover:bg-blue-50/50 gap-2 justify-start px-3"
                >
                    <Plus className="h-4 w-4" /> Add Social
                </Button>
            </div>
        </div>
    )
}
