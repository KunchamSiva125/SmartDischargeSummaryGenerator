import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
    persist(
        (set) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            role: null,

            login: (userData, token) => set({
                user: userData,
                token: token,
                isAuthenticated: true,
                role: userData.role,
            }),

            logout: () => set({
                user: null,
                token: null,
                isAuthenticated: false,
                role: null,
            }),

            updateUser: (updatedData) => set((state) => ({
                user: { ...state.user, ...updatedData },
            })),
        }),
        {
            name: 'auth-storage', // unique name
        }
    )
);
