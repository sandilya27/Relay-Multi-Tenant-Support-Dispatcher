'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  role: string;
  tenantId: string | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
  _hasHydrated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
  isSuperAdmin: () => boolean;
  setHasHydrated: (state: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      _hasHydrated: false,
      setAuth: (user, token) => {
        localStorage.setItem('relay_token', token);
        set({ user, token });
      },
      logout: () => {
        localStorage.removeItem('relay_token');
        set({ user: null, token: null });
      },
      isAuthenticated: () => !!get().token,
      isSuperAdmin: () => get().user?.role === 'SUPERADMIN',
      setHasHydrated: (state) => set({ _hasHydrated: state }),
    }),
    { 
      name: 'relay_auth', 
      partialize: (s) => ({ user: s.user, token: s.token }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      }
    }
  )
);
