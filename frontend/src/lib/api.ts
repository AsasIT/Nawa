// Centralized API fetch utility with automatic JWT authentication
const API_URL = 'http://localhost:8000';

export interface ApiOptions extends RequestInit {
    skipAuth?: boolean;
}

export async function apiFetch(endpoint: string, options: ApiOptions = {}) {
    const { skipAuth = false, headers = {}, ...restOptions } = options;

    const finalHeaders: HeadersInit = { ...headers };

    // Add JWT token from localStorage if not skipping auth
    if (!skipAuth && typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        if (token) {
            (finalHeaders as Record<string, string>)['Authorization'] = `Bearer ${token}`;
        }
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...restOptions,
        headers: finalHeaders,
    });

    if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
}

export default apiFetch;
