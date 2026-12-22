import { Capacitor } from '@capacitor/core';

// Central API configuration for Frontend
// In local browser dev, defaults to http://localhost:5000
// In production (Vercel / live domains) and Capacitor Android/iOS APK, routes to the public production backend.

const PROD_BACKEND_URL = 'https://job-portal-backend-six-ecru.vercel.app';

const getApiBaseUrl = () => {
    if (import.meta.env.VITE_API_BASE_URL) {
        return import.meta.env.VITE_API_BASE_URL;
    }
    if (Capacitor.isNativePlatform()) {
        return PROD_BACKEND_URL;
    }
    if (typeof window !== 'undefined') {
        const { hostname, protocol } = window.location;
        if (protocol === 'capacitor:' || protocol === 'file:') {
            return PROD_BACKEND_URL;
        }
        if (hostname && hostname !== 'localhost' && hostname !== '127.0.0.1') {
            return PROD_BACKEND_URL;
        }
    }
    return 'http://localhost:5000';
};

const rawUrl = getApiBaseUrl();
export const API_BASE_URL = rawUrl.replace(/\/+$/, '');

export default API_BASE_URL;
