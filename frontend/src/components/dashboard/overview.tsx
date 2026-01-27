"use client"

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts"
import { useTranslations, useLocale } from "next-intl"
import { STORE_CURRENCY } from "@/config/store"

interface OverviewProps {
    data: { name: string; total: number }[]
}

export function Overview({ data }: OverviewProps) {
    const t = useTranslations('Dashboard')
    const locale = useLocale()
    const isRTL = locale === 'ar'

    // Translate month names
    const localizedData = data.map(item => {
        // Try to match partial month names (e.g. "Nov" -> "nov", "November" -> "nov")
        const monthKey = item.name.toLowerCase().substring(0, 3)
        return {
            ...item,
            name: t(`months.${monthKey}`, { defaultMessage: item.name })
        }
    })

    return (
        <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={localizedData}>
                <defs>
                    {/* Electric Blue Gradient */}
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.02} />
                    </linearGradient>
                    {/* Glow Filter */}
                    <filter id="glowBlue" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" strokeWidth={0.5} />
                <XAxis
                    dataKey="name"
                    stroke="#94A3B8"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    reversed={isRTL}
                />
                <YAxis
                    stroke="#94A3B8"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${STORE_CURRENCY.symbol}${value}`}
                    domain={[0, 'auto']}
                    orientation={isRTL ? 'right' : 'left'}
                />
                <Tooltip
                    contentStyle={{
                        borderRadius: '10px',
                        border: 'none',
                        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.12)',
                        padding: '12px 16px',
                        backgroundColor: 'white'
                    }}
                    labelStyle={{ color: '#64748B', fontSize: '12px', marginBottom: '4px' }}
                    itemStyle={{ color: '#111827', fontWeight: 600 }}
                    cursor={{ stroke: '#3B82F6', strokeWidth: 1, strokeDasharray: '4 4' }}
                    formatter={(value: any) => [value, t('total')]}
                />
                <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorTotal)"
                    filter="url(#glowBlue)"
                    baseValue={0}
                />
            </AreaChart>
        </ResponsiveContainer>
    )
}

