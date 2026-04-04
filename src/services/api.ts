import axios from 'axios';
import { store } from '../store';
import { logout } from '../features/auth/authSlice';
import storage from './storage';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.13:3000';

const api = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(
    async (config) => {
        const token = await storage.getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response && error.response.status === 401) {
            // Handle unauthorized (session expired)
            await storage.clearAll();
            // Dispatch logout so Redux clears the user and navigation redirects to LoginScreen
            store.dispatch(logout());
        }
        return Promise.reject(error);
    }
);

export default api;
