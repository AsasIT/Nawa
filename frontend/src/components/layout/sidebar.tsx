"use client"

import { Link, usePathname } from "@/i18n/routing"
import { LayoutDashboard, ShoppingBag, Truck, Users, Settings, Package, Menu, LogOut, MessageSquare, ChevronDown, Layers, ClipboardList, Warehouse } from "lucide-react"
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
import { motion, AnimatePresence } from "framer-motion"
import { NAVIGATION_CONFIG } from "@/constants/navigation"

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> { }

export function Sidebar({ className }: SidebarProps) {
    const pathname = usePathname();
    const t = useTranslations('Sidebar');
    const [expanded, setExpanded] = useState<string[]>(['Inventory']);

    const toggle = (label: string) => {
        setExpanded(prev => prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label]);
    }

    const isActive = (href: string) => pathname === href;
    const hasActiveChild = (children: any[]) => children?.some(c => pathname === c.href);

    // Spring transition config with slight overshoot
    const springConfig = {
        type: "spring" as const,
        stiffness: 400,
        damping: 30,
        mass: 1
    };

    // Container variants for sub-menu
    const containerVariants = {
        hidden: {
            height: 0,
            opacity: 0,
        },
        visible: {
            height: "auto",
            opacity: 1,
            transition: {
                height: springConfig,
                opacity: { duration: 0.2 },
                staggerChildren: 0.05,
                delayChildren: 0.05
            }
        },
        exit: {
            height: 0,
            opacity: 0,
            transition: {
                height: { duration: 0.2 },
                opacity: { duration: 0.15 }
            }
        }
    };

    // Individual item variants with slide + fade
    const itemVariants = {
        hidden: {
            opacity: 0,
            x: -8,
            y: -4
        },
        visible: {
            opacity: 1,
            x: 0,
            y: 0,
            transition: springConfig
        },
        exit: {
            opacity: 0,
            x: -4,
            transition: { duration: 0.1 }
        }
    };

    return (
        <div
            className={cn("flex flex-col h-full text-white sidebar-glass", className)}
            style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            role="navigation"
            aria-label="Main Sidebar"
        >
            {/* Logo Section */}
            <div className="px-5 py-6">
                <Link href="/dashboard" className="flex items-center gap-3" aria-label="Nawa Dashboard Home">
                    {/* Premium Logo Icon */}
                    <div
                        className="w-9 h-9 rounded-md flex items-center justify-center font-bold text-lg text-white"
                        style={{
                            background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #EC4899 100%)',
                            boxShadow: '0 2px 8px rgba(99, 102, 241, 0.4)'
                        }}
                    >
                        N
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-xl font-semibold tracking-tight text-white">{t('logo.brand')}</span>
                        <span
                            className="text-[10px] font-medium px-1.5 py-0.5 rounded"
                            style={{ backgroundColor: 'rgba(148, 163, 184, 0.2)', color: '#94A3B8' }}
                        >
                            {t('logo.plan')}
                        </span>
                    </div>
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 space-y-1" role="list">
                {NAVIGATION_CONFIG.map((route) => {
                    const label = t(route.labelKey);
                    const isExpanded = expanded.includes(route.key);
                    const activeChild = route.children && hasActiveChild(route.children);

                    return (
                        <div key={route.key} role="listitem">
                            {route.children ? (
                                <>
                                    {/* Parent with children */}
                                    <button
                                        onClick={() => toggle(route.key)}
                                        aria-expanded={isExpanded}
                                        aria-controls={`submenu-${route.key}`}
                                        className={cn(
                                            "relative w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-150",
                                            (isExpanded || activeChild)
                                                ? "text-white"
                                                : "text-[#94A3B8] hover:text-white hover:bg-white/5"
                                        )}
                                    >
                                        <route.icon className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
                                        <span className="flex-1 text-start">{label}</span>

                                        {/* Animated Chevron - 180° rotation */}
                                        <motion.div
                                            animate={{ rotate: isExpanded ? 180 : 0 }}
                                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                        >
                                            <ChevronDown className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        </motion.div>
                                    </button>

                                    {/* Animated Children Container */}
                                    <AnimatePresence initial={false}>
                                        {isExpanded && (
                                            <motion.div
                                                id={`submenu-${route.key}`}
                                                variants={containerVariants}
                                                initial="hidden"
                                                animate="visible"
                                                exit="exit"
                                                className="ms-[18px] ps-4 border-s border-[#1E293B] overflow-hidden"
                                                role="group"
                                                aria-label={`${label} Submenu`}
                                            >
                                                <div className="pt-1 space-y-0.5">
                                                    {route.children.map((child, index) => (
                                                        <motion.div
                                                            key={child.href}
                                                            variants={itemVariants}
                                                            custom={index}
                                                        >
                                                            <Link
                                                                href={child.href}
                                                                aria-current={isActive(child.href) ? "page" : undefined}
                                                                className={cn(
                                                                    "relative flex items-center py-2 px-3 text-[13px] font-medium rounded-lg transition-all duration-150",
                                                                    isActive(child.href)
                                                                        ? "text-white bg-[#3B82F6]/10"
                                                                        : "text-[#94A3B8] hover:text-white hover:bg-white/5"
                                                                )}
                                                            >
                                                                {/* Active Indicator Bar with animation */}
                                                                {isActive(child.href) && (
                                                                    <motion.div
                                                                        layoutId="activeIndicator"
                                                                        className="absolute start-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-full"
                                                                        style={{ backgroundColor: '#3B82F6' }}
                                                                        transition={springConfig}
                                                                    />
                                                                )}
                                                                <span className="ml-1">{t(child.labelKey)}</span>
                                                            </Link>
                                                        </motion.div>
                                                    ))}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </>
                            ) : (
                                /* Regular nav item */
                                <Link
                                    href={route.href}
                                    aria-current={isActive(route.href) ? "page" : undefined}
                                    className={cn(
                                        "relative flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-150",
                                        isActive(route.href)
                                            ? "text-white bg-[#3B82F6]/10"
                                            : "text-[#94A3B8] hover:text-white hover:bg-white/5"
                                    )}
                                >
                                    {/* Active Indicator Bar */}
                                    {isActive(route.href) && (
                                        <motion.div
                                            layoutId="activeIndicatorMain"
                                            className="absolute start-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-full"
                                            style={{ backgroundColor: '#3B82F6' }}
                                            transition={springConfig}
                                        />
                                    )}
                                    <route.icon className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
                                    <span>{label}</span>
                                </Link>
                            )}
                        </div>
                    );
                })}
            </nav>

            {/* Logout Section */}
            <div className="px-3 py-4 border-t border-[#1E293B]">
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <button className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-[#94A3B8] hover:text-white hover:bg-white/5 rounded-lg transition-all duration-150">
                            <LogOut className="h-[18px] w-[18px]" strokeWidth={1.5} />
                            {t('logout')}
                        </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent
                        className="border-0 text-white"
                        style={{ backgroundColor: '#0F172A' }}
                    >
                        <AlertDialogHeader>
                            <AlertDialogTitle className="text-white">{t('logoutDialog.title')}</AlertDialogTitle>
                            <AlertDialogDescription className="text-[#94A3B8]">
                                {t('logoutDialog.description')}
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel className="bg-transparent border-[#1E293B] hover:bg-[#1E293B] text-white hover:text-white">
                                {t('logoutDialog.cancel')}
                            </AlertDialogCancel>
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
            <SheetContent
                side="left"
                className="p-0 border-r-0 text-white w-72"
                style={{ backgroundColor: '#0F172A' }}
            >
                <Sidebar />
            </SheetContent>
        </Sheet>
    );
}
