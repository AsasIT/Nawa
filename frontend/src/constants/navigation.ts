import {
    LayoutDashboard,
    ShoppingBag,
    MessageSquare,
    Package,
    Layers,
    Truck,
    Warehouse,
    ClipboardList,
    Users,
    Settings
} from "lucide-react";

export const NAVIGATION_CONFIG = [
    {
        key: 'dashboard',
        labelKey: 'dashboard',
        icon: LayoutDashboard,
        href: "/dashboard",
    },
    {
        key: 'orders',
        labelKey: 'orders',
        icon: ShoppingBag,
        href: "/orders",
    },
    {
        key: 'chat',
        labelKey: 'chat',
        icon: MessageSquare,
        href: "/chat",
    },
    {
        key: 'inventory',
        labelKey: 'inventory',
        icon: Package,
        href: "#",
        children: [
            { key: 'products', labelKey: 'products', href: "/inventory/products" },
            { key: 'categories', labelKey: 'categories', href: "/inventory/categories" },
            { key: 'suppliers', labelKey: 'suppliers', href: "/inventory/suppliers" },
            { key: 'warehouses', labelKey: 'warehouses', href: "/inventory/warehouses" },
            { key: 'procurement', labelKey: 'procurement', href: "/inventory/procurement" },
        ]
    },
    {
        key: 'customers',
        labelKey: 'customers',
        icon: Users,
        href: "/customers",
    },
    {
        key: 'settings',
        labelKey: 'settings',
        icon: Settings,
        href: "/settings",
    },
];
