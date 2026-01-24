"use client"

import { Link, usePathname } from "@/i18n/routing"
import { LayoutDashboard, ShoppingBag, Truck, Users, Settings, Package, Menu, LogOut, MessageSquare } from "lucide-react"
import { cn } from "@/lib/utils"
import { removeToken } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useState } from "react"
import { useTranslations } from "next-intl"

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> { }

export function Sidebar({ className }: SidebarProps) {
    const pathname = usePathname();
    const t = useTranslations('Sidebar');

    const routes = [
        {
            label: t('dashboard'),
            icon: LayoutDashboard,
            href: "/dashboard",
            color: "text-sky-500",
        },
        {
            label: t('orders'),
            icon: ShoppingBag,
            href: "/orders",
            color: "text-violet-500",
        },
        {
            label: t('chat'),
            icon: MessageSquare,
            href: "/chat",
            color: "text-violet-500",
        },
        {
            label: t('products'),
            icon: Package,
            href: "/products",
            color: "text-pink-700",
        },
        {
            label: t('customers'),
            icon: Users,
            href: "/customers",
            color: "text-orange-700",
        },
        {
            label: t('settings'),
            icon: Settings,
            href: "/settings",
        },
    ]

    return (
        <div className={cn("pb-12 space-y-4 py-4 h-full bg-slate-900 text-white", className)}>
            <div className="px-3 py-2 flex-1">
                <Link href="/dashboard" className="flex items-center pl-3 mb-14">
                    <div className="relative w-8 h-8 mr-4 me-4 rtl:ml-0 rtl:mr-0">
                        {/* Placeholder for Logo */}
                        <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-lg flex items-center justify-center font-bold text-lg">N</div>
                    </div>
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-purple-200 to-pink-200">
                        Nawa
                    </h1>
                </Link>
                <div className="space-y-1">
                    {routes.map((route) => (
                        <Link
                            key={route.href}
                            href={route.href}
                            className={cn(
                                "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-white hover:bg-white/10 rounded-lg transition",
                                pathname === route.href ? "text-white bg-white/10" : "text-zinc-400"
                            )}
                        >
                            <div className="flex items-center flex-1">
                                <route.icon className={cn("h-5 w-5 mr-3 rtl:ml-3 rtl:mr-0", route.color)} />
                                {route.label}
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
            <div className="px-3 py-2 border-t border-slate-800">
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <button className="text-sm group flex p-3 w-full justify-start font-medium cursor-pointer text-zinc-400 hover:text-white hover:bg-white/10 rounded-lg transition">
                            <div className="flex items-center flex-1">
                                <LogOut className="h-5 w-5 mr-3 rtl:ml-3 rtl:mr-0 text-red-500" />
                                {t('logout')}
                            </div>
                        </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="bg-slate-900 border-slate-800 text-white">
                        <AlertDialogHeader>
                            <AlertDialogTitle>{t('logoutDialog.title')}</AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-400">
                                {t('logoutDialog.description')}
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel className="bg-transparent border-slate-700 hover:bg-slate-800 text-white hover:text-white">{t('logoutDialog.cancel')}</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={() => {
                                    removeToken();
                                    window.location.href = "/login";
                                }}
                                className="bg-red-500 hover:bg-red-600 text-white border-0"
                            >
                                {t('logoutDialog.confirm')}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
    );
}

export function MobileSidebar() {
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu />
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 bg-slate-900 border-r-slate-800 text-white w-72">
                <Sidebar />
            </SheetContent>
        </Sheet>
    );
}
