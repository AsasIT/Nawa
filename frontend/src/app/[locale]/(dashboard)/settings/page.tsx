"use client"

import Link from "next/link"
import { MessageSquare, User, Shield, CreditCard, Building2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"

export default function SettingsPage() {
    const t = useTranslations('Settings');

    const items = [
        {
            title: "Company",
            description: "Configure your business details and SKU prefix",
            icon: Building2,
            href: "/settings/company",
            color: "text-indigo-500",
            bgColor: "bg-indigo-100 dark:bg-indigo-900/20",
        },
        {
            title: t('items.channels.title'),
            description: t('items.channels.description'),
            icon: MessageSquare,
            href: "/settings/channels",
            color: "text-violet-500",
            bgColor: "bg-violet-100 dark:bg-violet-900/20",
        },
        {
            title: t('items.account.title'),
            description: t('items.account.description'),
            icon: User,
            href: "/settings/account",
            color: "text-blue-500",
            bgColor: "bg-blue-100 dark:bg-blue-900/20",
        },
        {
            title: t('items.security.title'),
            description: t('items.security.description'),
            icon: Shield,
            href: "/settings/security",
            color: "text-green-500",
            bgColor: "bg-green-100 dark:bg-green-900/20",
        },
        {
            title: t('items.billing.title'),
            description: t('items.billing.description'),
            icon: CreditCard,
            href: "/settings/billing",
            color: "text-orange-500",
            bgColor: "bg-orange-100 dark:bg-orange-900/20",
        },
    ]

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">{t('title')}</h2>
                <p className="text-muted-foreground">
                    {t('subtitle')}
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
