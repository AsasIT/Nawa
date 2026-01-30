/**
 * Centralized API Configuration
 * Single source of truth for all API endpoints
 */

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.nawaiq.com";

/**
 * API Endpoints
 */
export const API_ENDPOINTS = {
    // Dashboard
    dashboard: {
        stats: `${API_BASE_URL}/dashboard/stats`,
        overview: `${API_BASE_URL}/dashboard/overview`,
        recentSales: `${API_BASE_URL}/dashboard/recent-sales`,
    },
    // Products
    products: {
        list: `${API_BASE_URL}/products/`,
        create: `${API_BASE_URL}/products/`,
        byId: (id: string) => `${API_BASE_URL}/products/${id}`,
    },
    // Categories
    categories: {
        list: `${API_BASE_URL}/categories/`,
        create: `${API_BASE_URL}/categories/`,
        byId: (id: string) => `${API_BASE_URL}/categories/${id}`,
    },
    // Suppliers
    suppliers: {
        list: `${API_BASE_URL}/suppliers/`,
        create: `${API_BASE_URL}/suppliers/`,
        byId: (id: string) => `${API_BASE_URL}/suppliers/${id}`,
    },
    // Warehouses
    warehouses: {
        list: `${API_BASE_URL}/warehouses/`,
        create: `${API_BASE_URL}/warehouses/`,
        byId: (id: string) => `${API_BASE_URL}/warehouses/${id}`,
    },
    // Procurement
    procurement: {
        list: `${API_BASE_URL}/procurement/`,
        create: `${API_BASE_URL}/procurement/`,
        byId: (id: string) => `${API_BASE_URL}/procurement/${id}`,
    },
    // Orders
    orders: {
        list: `${API_BASE_URL}/orders/`,
        byId: (id: string) => `${API_BASE_URL}/orders/${id}`,
    },
} as const;

/**
 * Typed fetch helper with error handling
 */
export async function apiFetch<T>(
    url: string,
    options?: RequestInit
): Promise<T> {
    const response = await fetch(url, {
        headers: {
            "Content-Type": "application/json",
            ...options?.headers,
        },
        ...options,
    });

    if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
}

/**
 * Convenience methods for common operations
 */
export const api = {
    get: <T>(url: string) => apiFetch<T>(url),
    post: <T>(url: string, data: unknown) =>
        apiFetch<T>(url, { method: "POST", body: JSON.stringify(data) }),
    put: <T>(url: string, data: unknown) =>
        apiFetch<T>(url, { method: "PUT", body: JSON.stringify(data) }),
    delete: <T>(url: string) =>
        apiFetch<T>(url, { method: "DELETE" }),
};
