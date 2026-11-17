// Central API configuration for Frontend
// In local development, defaults to http://localhost:5000
// In production (Vercel / live domains), automatically routes to production backend if not set

const getApiBaseUrl = () => {
    if (import.meta.env.VITE_API_BASE_URL) {
        return import.meta.env.VITE_API_BASE_URL;
    }
    if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        if (hostname && hostname !== 'localhost' && hostname !== '127.0.0.1') {
            return 'https://job-portal-backend-vedasparkitsolution-a11y.vercel.app';
        }
    }
    return 'http://localhost:5000';
};

const rawUrl = getApiBaseUrl();
export const API_BASE_URL = rawUrl.replace(/\/+$/, '');

export default API_BASE_URL;
