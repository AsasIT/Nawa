export interface Variant {
    size: string;
    color: string;
    stock: string; // Used for input, usually parsed to number
    sku: string;
    barcode: string;
    images: string[];
    warehouse?: string;
    trackStock?: boolean;
}

export interface Product {
    _id: string;
    name: string;
    price: number;
    description?: string;
    images?: string[];
    stock_quantity: number;
    category?: string;
    sku?: string;
}

export interface NavItem {
    label: string;
    icon?: any; // Lucide icon component
    href: string;
    children?: NavItem[];
}
