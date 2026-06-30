import { create } from "zustand";
import type { User } from "@/types";
import { MOCK_ADMIN_LOGIN, MOCK_LOGIN } from "@/lib/constants";
import { MOCK_USER } from "@/lib/mockData";
import { getAvatarPath } from "@/lib/avatars";

const AUTH_KEY = "dhb_ui_auth";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hydrate: () => void;
  mockLogin: (id: string, password: string) => boolean;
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

function buildUser(id: string, isAdmin: boolean): User {
  if (isAdmin) {
    return {
      uid: id,
      email: `${id}@dongne.local`,
      nickname: "관리자",
      profileImage: getAvatarPath("dragon"),
      level: 1,
      streak: 0,
      totalDistance: 0,
      totalDuration: 0,
      totalWorkoutCount: 0,
      weeklyAttendanceGoal: 5,
      createdAt: "2026-01-01T00:00:00.000Z",
      isAdmin: true,
    };
  }

  return {
    ...MOCK_USER,
    uid: id,
    nickname: id === "demo" ? MOCK_USER.nickname : id,
    email: `${id}@dongne.local`,
    isAdmin: false,
  };
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  hydrate: () => {
    const user = loadStoredUser();
    set({
      user,
      isAuthenticated: !!user,
      isLoading: false,
    });
  },

  mockLogin: (id, password) => {
    const trimmedId = id.trim();
    if (!trimmedId || !password) return false;

    let isAdmin = false;
    if (
      trimmedId === MOCK_ADMIN_LOGIN.id &&
      password === MOCK_ADMIN_LOGIN.password
    ) {
      isAdmin = true;
    } else if (
      trimmedId === MOCK_LOGIN.id &&
      password === MOCK_LOGIN.password
    ) {
      isAdmin = false;
    } else {
      return false;
    }

    const user = buildUser(trimmedId, isAdmin);
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    set({ user, isAuthenticated: true, isLoading: false });
    return true;
  },

  setUser: (user) => {
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    set({ user, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem(AUTH_KEY);
    set({ user: null, isAuthenticated: false });
  },
}));
