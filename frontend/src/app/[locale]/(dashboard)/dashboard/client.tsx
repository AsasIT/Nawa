"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Overview } from "@/components/dashboard/overview"
import { RecentSales } from "@/components/dashboard/recent-sales"
import { DollarSign, Users, CreditCard, Activity, TrendingUp } from "lucide-react"
import { useTranslations } from "next-intl"

export default function DashboardClient() {
    const [stats, setStats] = useState({
        revenue: 0,
        sales: 0,
        active_now: 0,
        customers: 0
    })
    const [overview, setOverview] = useState([])
    const [recentSales, setRecentSales] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, overviewRes, salesRes] = await Promise.all([
                    fetch("http://localhost:8000/dashboard/stats"),
                    fetch("http://localhost:8000/dashboard/overview"),
                    fetch("http://localhost:8000/dashboard/recent-sales")
                ])

                if (statsRes.ok && overviewRes.ok && salesRes.ok) {
                    const statsData = await statsRes.json()
                    const overviewData = await overviewRes.json()
                    const salesData = await salesRes.json()

                    setStats(statsData)
                    setOverview(overviewData)
                    setRecentSales(salesData)
                }
            } catch (error) {
                console.error("Failed to fetch dashboard data", error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
        // Refresh every 30 seconds for "Live" feel
        const interval = setInterval(fetchData, 30000)
        return () => clearInterval(interval)
    }, [])

    const t = useTranslations('Dashboard');

    if (loading) {
        return <div className="p-8 text-center text-muted-foreground flex items-center justify-center h-full">{t('loading')}</div>
    }

    return (
        <div className="flex-1 space-y-6 pt-2">
            <div className="flex items-center justify-between space-y-2">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{t('title')}</h2>
                    <p className="text-muted-foreground">{t('subtitle')}</p>
                </div>
                <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full flex items-center gap-2">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        {t('liveUpdates')}
                    </span>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{t('totalRevenue')}</CardTitle>
                        <DollarSign className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${stats.revenue.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground flex items-center mt-1">
                            <TrendingUp className="h-3 w-3 text-emerald-500 mr-1" />
                            <span className="text-emerald-600 font-medium">+20.1%</span>
                            <span className="ml-1">{t('fromLastMonth')}</span>
                        </p>
                    </CardContent>
                </Card>
                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{t('customers')}</CardTitle>
                        <Users className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+{stats.customers}</div>
                        <p className="text-xs text-muted-foreground flex items-center mt-1">
                            <TrendingUp className="h-3 w-3 text-emerald-500 mr-1" />
                            <span className="text-emerald-600 font-medium">+180.1%</span>
                            <span className="ml-1">{t('fromLastMonth')}</span>
                        </p>
                    </CardContent>
                </Card>
                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{t('sales')}</CardTitle>
                        <CreditCard className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+{stats.sales}</div>
                        <p className="text-xs text-muted-foreground flex items-center mt-1">
                            <TrendingUp className="h-3 w-3 text-emerald-500 mr-1" />
                            <span className="text-emerald-600 font-medium">+19%</span>
                            <span className="ml-1">{t('fromLastMonth')}</span>
                        </p>
                    </CardContent>
                </Card>
                <Card className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{t('activeChats')}</CardTitle>
                        <Activity className="h-4 w-4 text-rose-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+{stats.active_now}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            +0 {t('sinceLastHour')}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4 hover:shadow-md transition-shadow">
                    <CardHeader>
                        <CardTitle>{t('revenueOverview')}</CardTitle>
                        <CardDescription>
                            {t('revenueDescription')}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <Overview data={overview} />
                    </CardContent>
                </Card>
                <Card className="col-span-3 hover:shadow-md transition-shadow">
                    <CardHeader>
                        <CardTitle>{t('recentSales')}</CardTitle>
                        <CardDescription>
                            {t('salesTotal', { count: stats.sales })}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <RecentSales data={recentSales} />
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
