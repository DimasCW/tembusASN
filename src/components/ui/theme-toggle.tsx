"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export type AppTheme = "dark" | "light";

const THEME_KEY = "tembusasn_theme_v2";
const EXAM_THEME_KEY = "tembusasn_exam_theme_v2";
const THEME_EVENT = "tembusasn-theme-change";

export function readStoredTheme(): AppTheme {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore storage errors
  }
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function applyAppTheme(next: AppTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (next === "dark") {
    root.classList.remove("light");
    root.classList.add("dark");
    root.setAttribute("data-theme", "dark");
    root.style.colorScheme = "dark";
  } else {
    root.classList.remove("dark");
    root.classList.add("light");
    root.setAttribute("data-theme", "light");
    root.style.colorScheme = "light";
  }
  try {
    window.localStorage.setItem(THEME_KEY, next);
    window.localStorage.setItem(EXAM_THEME_KEY, next);
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent<AppTheme>(THEME_EVENT, { detail: next }));
}

function subscribeTheme(onStoreChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY && (e.newValue === "light" || e.newValue === "dark")) {
      applyAppTheme(e.newValue);
      onStoreChange();
    }
  };
  window.addEventListener(THEME_EVENT, onStoreChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

function getServerThemeSnapshot(): AppTheme {
  return "light";
}

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className = "" }: ThemeToggleProps) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    readStoredTheme,
    getServerThemeSnapshot
  );

  const isLight = theme === "light";

  function handleToggle() {
    applyAppTheme(isLight ? "dark" : "light");
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={isLight ? "Ganti ke mode malam" : "Ganti ke mode kertas terang"}
      aria-label={isLight ? "Ganti ke mode malam" : "Ganti ke mode kertas terang"}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-white/[0.2] dark:hover:bg-white/[0.08] dark:hover:text-white",
        compact ? "h-8 w-8 p-0" : "h-8 px-2.5 sm:px-3",
        className
      )}
    >
      {isLight ? (
        <Moon className="h-3.5 w-3.5 shrink-0 text-slate-600" />
      ) : (
        <Sun className="h-3.5 w-3.5 shrink-0 text-amber-300" />
      )}
      {!compact && (
        <span className="hidden sm:inline">{isLight ? "Malam" : "Terang"}</span>
      )}
    </button>
  );
}
