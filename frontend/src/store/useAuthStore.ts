import { create } from "zustand";
import type { User, SavedResume } from "../types/auth";
import type { ResumeData } from "../types/resume";
import {
  authLogin,
  authRegister,
  authOAuth,
  authGetMe,
  cloudListResumes,
  cloudCreateResume,
  cloudUpdateResume,
  cloudDuplicateResume,
  cloudDeleteResume
} from "../services/api";

interface AuthState {
  user: User | null;
  token: string | null;
  savedResumes: SavedResume[];
  activeCloudResumeId: number | null;
  isLoading: boolean;
  isSyncing: boolean;
  lastSyncedAt: Date | null;
  syncError: string | null;

  // Modal UI state
  authModalOpen: boolean;
  authModalTab: "login" | "register";
  openAuthModal: (tab?: "login" | "register") => void;
  closeAuthModal: () => void;

  // Auth actions
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, pass: string) => Promise<void>;
  loginWithOAuth: (provider: "google" | "facebook", email: string, name: string, avatarUrl?: string) => Promise<void>;
  logout: () => void;
  initAuth: () => Promise<void>;

  // Cloud resume actions
  fetchSavedResumes: () => Promise<void>;
  syncCurrentResumeToCloud: (
    title: string,
    templateId: string,
    accentColor: string,
    fontFamily: string,
    resumeData: ResumeData,
    atsScore?: number
  ) => Promise<SavedResume | null>;
  duplicateResume: (id: number) => Promise<SavedResume | null>;
  deleteResume: (id: number) => Promise<void>;
  setActiveCloudResumeId: (id: number | null) => void;
}

const TOKEN_KEY = "livecv_auth_token";
const USER_KEY = "livecv_auth_user";
const ACTIVE_RESUME_ID_KEY = "livecv_active_cloud_resume_id";

function getInitialUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getInitialToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function getInitialActiveResumeId(): number | null {
  try {
    const raw = localStorage.getItem(ACTIVE_RESUME_ID_KEY);
    return raw ? parseInt(raw, 10) : null;
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: getInitialUser(),
  token: getInitialToken(),
  savedResumes: [],
  activeCloudResumeId: getInitialActiveResumeId(),
  isLoading: false,
  isSyncing: false,
  lastSyncedAt: null,
  syncError: null,

  authModalOpen: false,
  authModalTab: "login",

  openAuthModal: (tab = "login") => set({ authModalOpen: true, authModalTab: tab }),
  closeAuthModal: () => set({ authModalOpen: false }),

  loginWithEmail: async (email: string, pass: string) => {
    set({ isLoading: true, syncError: null });
    try {
      const res = await authLogin(email, pass);
      localStorage.setItem(TOKEN_KEY, res.access_token);
      localStorage.setItem(USER_KEY, JSON.stringify(res.user));
      set({
        user: res.user,
        token: res.access_token,
        authModalOpen: false,
        isLoading: false
      });
      get().fetchSavedResumes();
    } catch (err: any) {
      set({ isLoading: false, syncError: err?.message || "Login failed" });
      throw err;
    }
  },

  registerWithEmail: async (name: string, email: string, pass: string) => {
    set({ isLoading: true, syncError: null });
    try {
      const res = await authRegister(name, email, pass);
      localStorage.setItem(TOKEN_KEY, res.access_token);
      localStorage.setItem(USER_KEY, JSON.stringify(res.user));
      set({
        user: res.user,
        token: res.access_token,
        authModalOpen: false,
        isLoading: false
      });
      get().fetchSavedResumes();
    } catch (err: any) {
      set({ isLoading: false, syncError: err?.message || "Registration failed" });
      throw err;
    }
  },

  loginWithOAuth: async (provider: "google" | "facebook", email: string, name: string, avatarUrl?: string) => {
    set({ isLoading: true, syncError: null });
    try {
      const res = await authOAuth(provider, email, name, avatarUrl);
      localStorage.setItem(TOKEN_KEY, res.access_token);
      localStorage.setItem(USER_KEY, JSON.stringify(res.user));
      set({
        user: res.user,
        token: res.access_token,
        authModalOpen: false,
        isLoading: false
      });
      get().fetchSavedResumes();
    } catch (err: any) {
      set({ isLoading: false, syncError: err?.message || "Social login failed" });
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(ACTIVE_RESUME_ID_KEY);
    set({
      user: null,
      token: null,
      savedResumes: [],
      activeCloudResumeId: null,
      lastSyncedAt: null,
      syncError: null
    });
  },

  initAuth: async () => {
    const token = get().token;
    if (!token) return;
    try {
      const user = await authGetMe();
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      set({ user });
      await get().fetchSavedResumes();
    } catch {
      // Token expired or invalid
      get().logout();
    }
  },

  fetchSavedResumes: async () => {
    if (!get().token) return;
    try {
      const items = await cloudListResumes();
      set({ savedResumes: items });
    } catch (err) {
      console.warn("Could not fetch resumes from cloud:", err);
    }
  },

  syncCurrentResumeToCloud: async (
    title: string,
    templateId: string,
    accentColor: string,
    fontFamily: string,
    resumeData: ResumeData,
    atsScore: number = 0
  ) => {
    if (!get().user || !get().token) {
      return null;
    }

    set({ isSyncing: true, syncError: null });
    try {
      let saved: SavedResume;
      const activeId = get().activeCloudResumeId;

      if (activeId) {
        // Update existing resume in user's profile
        saved = await cloudUpdateResume(
          activeId,
          title,
          templateId,
          accentColor,
          fontFamily,
          resumeData,
          atsScore
        );
      } else {
        // Create new resume under user's profile
        saved = await cloudCreateResume(
          title,
          templateId,
          accentColor,
          fontFamily,
          resumeData
        );
        localStorage.setItem(ACTIVE_RESUME_ID_KEY, String(saved.id));
        set({ activeCloudResumeId: saved.id });
      }

      // Refresh list
      const updatedList = get().savedResumes.filter((r) => r.id !== saved.id);
      set({
        savedResumes: [saved, ...updatedList],
        lastSyncedAt: new Date(),
        isSyncing: false
      });
      return saved;
    } catch (err: any) {
      set({
        isSyncing: false,
        syncError: err?.message || "Cloud sync error"
      });
      return null;
    }
  },

  duplicateResume: async (id: number) => {
    try {
      const clone = await cloudDuplicateResume(id);
      set((state) => ({
        savedResumes: [clone, ...state.savedResumes]
      }));
      return clone;
    } catch (err) {
      console.error("Duplicate resume error:", err);
      return null;
    }
  },

  deleteResume: async (id: number) => {
    try {
      await cloudDeleteResume(id);
      set((state) => {
        const nextList = state.savedResumes.filter((r) => r.id !== id);
        const nextActiveId = state.activeCloudResumeId === id ? null : state.activeCloudResumeId;
        if (nextActiveId === null) {
          localStorage.removeItem(ACTIVE_RESUME_ID_KEY);
        }
        return {
          savedResumes: nextList,
          activeCloudResumeId: nextActiveId
        };
      });
    } catch (err) {
      console.error("Delete resume error:", err);
      throw err;
    }
  },

  setActiveCloudResumeId: (id: number | null) => {
    if (id !== null) {
      localStorage.setItem(ACTIVE_RESUME_ID_KEY, String(id));
    } else {
      localStorage.removeItem(ACTIVE_RESUME_ID_KEY);
    }
    set({ activeCloudResumeId: id });
  }
}));
