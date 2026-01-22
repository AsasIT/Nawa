"use client"

import Link from "next/link"
import { MessageSquare, User, Shield, CreditCard } from "lucide-react"
import { cn } from "@/lib/utils"

const items = [
    {
        title: "Channels",
        description: "Connect your social media accounts (WhatsApp, Instagram, Facebook).",
        icon: MessageSquare,
        href: "/settings/channels",
        color: "text-violet-500",
        bgColor: "bg-violet-100 dark:bg-violet-900/20",
    },
    {
        title: "Account",
        description: "Manage your account settings and preferences.",
        icon: User,
        href: "/settings/account",
        color: "text-blue-500",
        bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
        title: "Security",
        description: "Configure two-factor authentication and password.",
        icon: Shield,
        href: "/settings/security",
        color: "text-green-500",
        bgColor: "bg-green-100 dark:bg-green-900/20",
    },
    {
        title: "Billing",
        description: "Manage your subscription and billing details.",
        icon: CreditCard,
        href: "/settings/billing",
        color: "text-orange-500",
        bgColor: "bg-orange-100 dark:bg-orange-900/20",
    },
]

export default function SettingsPage() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
                <p className="text-muted-foreground">
                    Manage your store settings and integrations.
                </p>
            </div>
            <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className="group relative flex flex-col gap-2 rounded-xl border p-6 hover:shadow-md transition-all hover:border-primary/50"
                    >
                        <div className="flex items-center gap-4">
                            <div className={cn("p-2 rounded-lg", item.bgColor)}>
                                <item.icon className={cn("h-6 w-6", item.color)} />
                            </div>
                            <h3 className="font-semibold">{item.title}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {item.description}
                        </p>
                    </Link>
                ))}
            </div>
        </div>
    )
}
