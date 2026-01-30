"use client"

import { useEffect, useState, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Overview } from "@/components/dashboard/overview"
import { RecentSales } from "@/components/dashboard/recent-sales"
import { DollarSign, Users, CreditCard, Activity, TrendingUp } from "lucide-react"
import { useTranslations } from "next-intl"
import { motion, useSpring, useTransform } from "framer-motion"
import { API_BASE_URL } from "@/lib/api-config";

// Animated Number Component with count-up effect
function AnimatedNumber({ value, prefix = "", suffix = "", decimals = 0 }: {
    value: number
    prefix?: string
    suffix?: string
    decimals?: number
}) {
    const spring = useSpring(0, { stiffness: 100, damping: 30 })
    const display = useTransform(spring, (latest) =>
        `${prefix}${latest.toFixed(decimals)}${suffix}`
    )
    const ref = useRef<HTMLSpanElement>(null)
    const [displayValue, setDisplayValue] = useState(`${prefix}0${suffix}`)

    useEffect(() => {
        spring.set(value)
        const unsubscribe = display.on("change", (v) => setDisplayValue(v))
        return () => unsubscribe()
    }, [value, spring, display])

    return <span ref={ref}>{displayValue}</span>
}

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
                // Get auth token from localStorage
                const token = localStorage.getItem('token');
                const headers: HeadersInit = {};
                if (token) {
                    headers['Authorization'] = `Bearer ${token}`;
                }

                const [statsRes, overviewRes, salesRes] = await Promise.all([
                    fetch(API_BASE_URL + "/dashboard/stats", { headers }),
                    fetch(API_BASE_URL + "/dashboard/overview", { headers }),
                    fetch(API_BASE_URL + "/dashboard/recent-sales", { headers })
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
                    <span className="text-sm text-muted-foreground bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full flex items-center gap-2">
                        <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping-ring absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                        </span>
                        {t('liveUpdates')}
                    </span>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card className="metric-card">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">{t('totalRevenue')}</CardTitle>
                            <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950">
                                <DollarSign className="h-4 w-4 text-emerald-500 icon-glow-emerald" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                <AnimatedNumber value={stats.revenue} prefix="$" decimals={2} />
                            </div>
                            <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-2">
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-medium">
                                    <TrendingUp className="h-3 w-3" />
                                    +20.1%
                                </span>
                                <span>{t('fromLastMonth')}</span>
                            </p>
                        </CardContent>
                    </Card>
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card className="metric-card">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">{t('customers')}</CardTitle>
                            <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950">
                                <Users className="h-4 w-4 text-blue-500 icon-glow-blue" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                +<AnimatedNumber value={stats.customers} />
                            </div>
                            <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-2">
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-medium">
                                    <TrendingUp className="h-3 w-3" />
                                    +180.1%
                                </span>
                                <span>{t('fromLastMonth')}</span>
                            </p>
                        </CardContent>
                    </Card>
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <Card className="metric-card">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">{t('sales')}</CardTitle>
                            <div className="p-2 rounded-lg bg-orange-50 dark:bg-orange-950">
                                <CreditCard className="h-4 w-4 text-orange-500 icon-glow-orange" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                +<AnimatedNumber value={stats.sales} />
                            </div>
                            <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-2">
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 font-medium">
                                    <TrendingUp className="h-3 w-3" />
                                    +19%
                                </span>
                                <span>{t('fromLastMonth')}</span>
                            </p>
                        </CardContent>
                    </Card>
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <Card className="metric-card">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">{t('activeChats')}</CardTitle>
                            <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950">
                                <Activity className="h-4 w-4 text-rose-500 icon-glow-rose" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                +<AnimatedNumber value={stats.active_now} />
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                +0 {t('sinceLastHour')}
                            </p>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                <motion.div
                    className="col-span-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <Card className="metric-card h-full">
                        <CardHeader>
                            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t('revenueOverview')}</CardTitle>
                            <CardDescription>
                                {t('revenueDescription')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="pl-2">
                            <Overview data={overview} />
                        </CardContent>
                    </Card>
                </motion.div>
                <motion.div
                    className="col-span-3"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <Card className="metric-card h-full">
                        <CardHeader>
                            <CardTitle className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t('recentSales')}</CardTitle>
                            <CardDescription>
                                {t('salesTotal', { count: stats.sales })}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <RecentSales data={recentSales} />
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </div>
    )
}
