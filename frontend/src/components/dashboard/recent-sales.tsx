import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar"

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
    return (
        <div className="space-y-8">
            {data.length === 0 ? (
                <div className="text-center text-muted-foreground">No recent sales</div>
            ) : (
                data.map((sale) => (
                    <div className="flex items-center" key={sale.id}>
                        <Avatar className="h-9 w-9">
                            <AvatarImage src={sale.avatar} alt="Avatar" />
                            <AvatarFallback>{sale.customer_name[0]}</AvatarFallback>
                        </Avatar>
                        <div className="ml-4 space-y-1">
                            <p className="text-sm font-medium leading-none">{sale.customer_name}</p>
                            <p className="text-sm text-muted-foreground">{sale.email}</p>
                        </div>
                        <div className="ml-auto font-medium">+${sale.amount.toFixed(2)}</div>
                    </div>
                ))
            )}
        </div>
    )
}
