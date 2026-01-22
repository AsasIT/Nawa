export const API_URL = 'http://localhost:8000';

export interface User {
    email: string;
    full_name?: string;
}

export interface AuthResponse {
    access_token: string;
    token_type: string;
}

export const setToken = (token: string) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem('token', token);
        // Also set a cookie for middleware (simplified for now, ideally httpOnly from backend)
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
