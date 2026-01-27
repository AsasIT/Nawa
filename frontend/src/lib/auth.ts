export const API_URL = 'http://localhost:8000';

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
        document.cookie = `token=${token}; path=/; max-age=86400; SameSite=Strict`;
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
        document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    }
};

export const isAuthenticated = () => {
    return !!getToken();
};

const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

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
