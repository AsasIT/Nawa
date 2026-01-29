export const API_URL = '/api';

export interface User {
    email: string;
    full_name?: string;
    avatar_url?: string;
    two_factor_enabled?: boolean;
}

export interface AuthResponse {
    access_token: string;
    token_type: string;
}

export const setToken = (token: string) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem('token', token);
        // We do NOT set a cookie here anymore. 
        // The 'refresh_token' HttpOnly cookie is handled by the backend.
    }
};

export const getToken = () => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('token');
    }
    return null;
};

export const removeToken = () => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        // We calling the logout endpoint to clear the HttpOnly cookie
        fetch(`${API_URL}/auth/logout`, { method: 'POST' });
    }
};

export const isAuthenticated = () => {
    return !!getToken();
};

const refreshToken = async (): Promise<string | null> => {
    try {
        const res = await fetch(`${API_URL}/auth/refresh`, {
            method: 'POST',
        });
        if (res.ok) {
            const data = await res.json();
            setToken(data.access_token);
            return data.access_token;
        }
    } catch (e) {
        console.error("Failed to refresh token", e);
    }
    return null;
};

export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
    let token = getToken();
    let headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    } as HeadersInit;

    let response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    // Intercept 401 to try refresh
    if (response.status === 401) {
        token = await refreshToken();
        if (token) {
            // Retry request with new token
            headers = {
                ...headers,
                'Authorization': `Bearer ${token}`,
            } as HeadersInit;

            response = await fetch(`${API_URL}${endpoint}`, {
                ...options,
                headers,
            });
        }
    }

    if (!response.ok) {
        if (response.status === 401) {
            removeToken();
            if (typeof window !== 'undefined') {
                window.location.href = '/login';
            }
        }
        const error = await response.json();
        throw new Error(error.detail || 'API request failed');
    }

    return response.json();
};

export const authApi = {
    getMe: () => apiFetch('/users/me'),
    updateMe: (data: Partial<User>) => apiFetch('/users/me', {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    changePassword: (data: { current_password: string; new_password: string }) => apiFetch('/users/me/password', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    toggle2FA: (enable: boolean) => apiFetch(`/users/me/2fa?enable=${enable}`, {
        method: 'POST',
    }),
    uploadAvatar: async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);

        const token = getToken();
        const headers: HeadersInit = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        // Note: Content-Type is set automatically by browser for FormData

        const response = await fetch(`${API_URL}/users/me/avatar`, {
            method: 'POST',
            headers,
            body: formData,
        });

        if (!response.ok) {
            if (response.status === 401) {
                removeToken();
                if (typeof window !== 'undefined') {
                    window.location.href = '/login';
                }
            }
            const error = await response.json();
            throw new Error(error.detail || 'Upload failed');
        }

        return response.json();
    }
};
