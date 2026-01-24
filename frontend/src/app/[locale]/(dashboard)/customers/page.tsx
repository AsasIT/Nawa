"use client"

import { useTranslations } from "next-intl"

export default function CustomersPage() {
    const t = useTranslations('Customers');

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">{t('title')}</h2>
            </div>
            <div className="hidden h-full flex-1 flex-col space-y-8 md:flex">
                <div className="flex items-center justify-center h-[50vh] border rounded-lg border-dashed">
                    <div className="text-center">
                        <h3 className="text-lg font-medium">{t('title')}</h3>
                        <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
