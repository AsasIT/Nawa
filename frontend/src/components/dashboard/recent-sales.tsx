import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar"
import { ArrowRight, Eye } from "lucide-react"

import { useTranslations } from "next-intl"
import { STORE_CURRENCY } from "@/config/store"

interface RecentSalesProps {
    data: {
        id: string;
        customer_name: string;
        email: string;
        amount: number;
        avatar?: string;
    }[]
}

export function RecentSales({ data }: RecentSalesProps) {
    const t = useTranslations('Dashboard')
    return (
        <div className="space-y-4">
            {data.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">No recent sales</div>
            ) : (
                <>
                    <div className="space-y-2">
                        {data.map((sale) => (
                            <div
                                className="flex items-center p-3 -mx-3 rounded-lg cursor-pointer transition-all duration-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:shadow-sm hover:-translate-y-0.5 group"
                                key={sale.id}
                            >
                                <Avatar className="h-10 w-10 border border-slate-100">
                                    <AvatarImage src={sale.avatar} alt="Avatar" />
                                    <AvatarFallback className="bg-slate-100 text-slate-600 font-medium">
                                        {sale.customer_name[0]}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="ml-4 rtl:ml-0 rtl:mr-4 space-y-0.5 flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                        {sale.customer_name}
                                    </p>
                                    <p className="text-xs text-slate-400 truncate">{sale.email}</p>
                                </div>
                                <div className="ml-4 rtl:ml-0 rtl:mr-4 text-base font-semibold font-tabular text-slate-900 dark:text-slate-100">
                                    +{STORE_CURRENCY.symbol}{sale.amount.toFixed(2)}
                                </div>
                                <div className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Eye className="h-4 w-4 text-slate-400 hover:text-blue-500" />
                                </div>
                            </div>
                        ))}
                    </div>
                    <button className="w-full flex items-center justify-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium pt-2 transition-colors group">
                        {t('viewAll')}
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                </>
            )}
        </div>
    )
}


