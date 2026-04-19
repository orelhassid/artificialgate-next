"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import type { AppSettings, UserProfile } from "@/types";
import { getT, type Language } from "@/lib/i18n";
import { getPreferences, updatePreferences, getProfile } from "@/lib/api";

interface AppContextValue {
  settings: AppSettings;
  setSettings: (s: Partial<AppSettings>) => void;
  userProfile: UserProfile | null;
  setUserProfile: (p: UserProfile) => void;
  t: (key: string) => string;
  isRtl: boolean;
  toasts: UiToast[];
  addToast: (message: string, level?: ToastLevel) => void;
  isAdmin: boolean;
}

type ToastLevel = "error" | "success" | "info";
interface UiToast { id: number; message: string; level: ToastLevel }

const AppCtx = createContext<AppContextValue | null>(null);

const INITIAL_SETTINGS: AppSettings = {
  version: "1.0.0",
  theme: "light",
  language: "he",
  animationsEnabled: true,
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const [settings, setSettingsState] = useState<AppSettings>(INITIAL_SETTINGS);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [toasts, setToasts] = useState<UiToast[]>([]);
  const [toastId, setToastId] = useState(0);

  // Load preferences on mount
  useEffect(() => {
    // Try localStorage first for instant theme
    try {
      const stored = localStorage.getItem("ag_theme") as "light" | "dark" | null;
      if (stored) setSettingsState((s) => ({ ...s, theme: stored }));
    } catch {}

    if (session?.user) {
      getPreferences()
        .then(({ preferences }) => setSettingsState(preferences))
        .catch(() => {});
      getProfile()
        .then(({ profile }) => setUserProfile(profile))
        .catch(() => {});
    }
  }, [session?.user?.email]);

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try { localStorage.setItem("ag_theme", settings.theme); } catch {}
  }, [settings.theme]);

  // Apply RTL direction
  useEffect(() => {
    document.documentElement.dir = settings.language === "he" ? "rtl" : "ltr";
    document.documentElement.lang = settings.language;
  }, [settings.language]);

  const setSettings = useCallback(async (partial: Partial<AppSettings>) => {
    setSettingsState((prev) => {
      const next = { ...prev, ...partial };
      if (session?.user) updatePreferences(next).catch(() => {});
      return next;
    });
  }, [session?.user]);

  const addToast = useCallback((message: string, level: ToastLevel = "info") => {
    const id = toastId + 1;
    setToastId(id);
    setToasts((prev) => [...prev, { id, message, level }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, [toastId]);

  const t = getT(settings.language as Language);
  const isRtl = settings.language === "he";
  const isAdmin = !!(session?.user as { isAdmin?: boolean })?.isAdmin;

  return (
    <AppCtx.Provider value={{ settings, setSettings, userProfile, setUserProfile, t, isRtl, toasts, addToast, isAdmin }}>
      {children}
      {/* Toast container */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 end-4 z-[9999] flex flex-col gap-2 pointer-events-none">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`px-4 py-3 rounded-lg shadow-lg text-sm font-medium pointer-events-auto transition-all ${
                toast.level === "error"
                  ? "bg-red-600 text-white"
                  : toast.level === "success"
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900"
              }`}
            >
              {toast.message}
            </div>
          ))}
        </div>
      )}
    </AppCtx.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}
