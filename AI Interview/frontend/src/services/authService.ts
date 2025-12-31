import { api } from './api';

export const authService = {
    login: async (credentials: { username: string; password?: string }) => {
        return api.post<any>('/users/login', credentials);
    },

    register: async (userData: any) => {
        return api.post<any>('/users', userData);
    },

    getAllUsers: async () => {
        return api.get<any[]>('/users');
    },

    resetPassword: async (id: string, password: string) => {
        return api.put<{ message: string }>(`/users/${id}/reset-password`, { password });
    }
};
