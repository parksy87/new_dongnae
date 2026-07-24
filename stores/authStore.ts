import { create } from "zustand";
import type { User } from "@/types";
import { fetchCurrentUser, loginWithGnuboard } from "@/lib/api/auth";
import { updateProfile as updateProfileApi } from "@/lib/api/profile";
import { getApiBaseUrl } from "@/lib/api/client";

const AUTH_KEY = "dhb_ui_auth";
const TOKEN_KEY = "dhb_ui_token";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hydrate: () => Promise<void>;
  login: (id: string, password: string) => Promise<boolean>;
  updateProfile: (data: { nickname: string; profileImage: string }) => Promise<boolean>;
  setUser: (user: User) => void;
  logout: () => void;
}

function loadStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

function loadStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

function persistSession(user: User, token: string) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  localStorage.setItem(TOKEN_KEY, token);
}

function clearSession() {
  localStorage.removeItem(AUTH_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  hydrate: async () => {
    const user = loadStoredUser();
    const token = loadStoredToken();

    if (user && token && getApiBaseUrl()) {
      try {
        const fresh = await fetchCurrentUser(token);
        persistSession(fresh, token);
        set({
          user: fresh,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
        return;
      } catch {
        clearSession();
      }
    }

    set({
      user,
      token,
      isAuthenticated: !!user,
      isLoading: false,
    });
  },

  login: async (id, password) => {
    const trimmedId = id.trim();
    if (!trimmedId || !password) return false;

    if (!getApiBaseUrl()) {
      return false;
    }

    try {
      const { user, token } = await loginWithGnuboard(trimmedId, password);
      persistSession(user, token);
      set({ user, token, isAuthenticated: true, isLoading: false });
      return true;
    } catch {
      return false;
    }
  },

  updateProfile: async (data) => {
    const token = loadStoredToken();
    if (!token) return false;

    try {
      const user = await updateProfileApi(data);
      persistSession(user, token);
      set({ user, isAuthenticated: true, token });
      return true;
    } catch {
      return false;
    }
  },

  setUser: (user) => {
    const token = loadStoredToken();
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    set({ user, isAuthenticated: true, token });
  },

  logout: () => {
    clearSession();
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
