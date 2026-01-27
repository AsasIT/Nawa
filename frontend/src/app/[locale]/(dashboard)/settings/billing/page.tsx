"use client"

import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check } from "lucide-react"

export default function BillingSettingsPage() {
    const t = useTranslations('Settings.billing');

    return (
        <div className="max-w-4xl space-y-8">
            <div>
                <h3 className="text-xl font-medium">{t('title')}</h3>
                <p className="text-sm text-slate-500">{t('description')}</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card className="border-2 border-blue-600 relative">
                    <div className="absolute top-0 right-0 p-3">
                        <Badge className="bg-blue-600">{t('currentPlan')}</Badge>
                    </div>
                    <CardHeader>
                        <CardTitle>{t('proPlan')}</CardTitle>
                        <CardDescription>{t('proDesc')}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="text-3xl font-bold">$29<span className="text-sm font-normal text-slate-500">/mo</span></div>
                        <ul className="space-y-2 text-sm">
                            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500" /> {t('features.users')}</li>
                            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500" /> {t('features.products')}</li>
                            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500" /> {t('features.analytics')}</li>
                        </ul>
                        <Button className="w-full" variant="outline">{t('manageSubscription')}</Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{t('enterprisePlan')}</CardTitle>
                        <CardDescription>{t('enterpriseDesc')}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="text-3xl font-bold">$99<span className="text-sm font-normal text-slate-500">/mo</span></div>
                        <ul className="space-y-2 text-sm">
                            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500" /> {t('features.unlimited')}</li>
                            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500" /> {t('features.support')}</li>
                            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-green-500" /> {t('features.api')}</li>
                        </ul>
                        <Button className="w-full">{t('upgrade')}</Button>
                    </CardContent>
                </Card>
            </div>

            <div className="rounded-lg border p-4 bg-slate-50 dark:bg-slate-900/50">
                <div className="flex items-center justify-between">
                    <div>
                        <h4 className="font-medium">{t('paymentMethod')}</h4>
                        <p className="text-sm text-slate-500">**** **** **** 4242 (Visa)</p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-blue-600">{t('update')}</Button>
                </div>
            </div>
        </div>
    )
}
