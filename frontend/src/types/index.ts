export interface Variant {
    size: string;
    color: string;
    stock: string | number;
    sku: string;
    barcode: string;
    barcode_format?: string;
    warehouse_id?: string;
    images: string[];
    track_stock?: boolean;
}

export enum VisibilityStatus {
    PRIVATE = "Private",
    MARKET_READY = "Market-Ready",
    STOREFRONT = "Storefront"
}

export interface Product {
    _id: string;
    name: string;
    name_ar?: string;
    price: number;
    description?: string;
    images?: string[];
    stock_quantity: number;
    category?: string;
    supplier?: string;
    sku?: string;
    item_code?: string;
    visibility_status: VisibilityStatus;
    variants?: Variant[];
}

export interface NavItem {
    label: string;
    icon?: any;
    href: string;
    children?: NavItem[];
}

