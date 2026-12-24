"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export type AppTheme = "dark" | "light";

const THEME_KEY = "tembusasn_theme";
const EXAM_THEME_KEY = "tembusasn_exam_theme";
const THEME_EVENT = "tembusasn-theme-change";

export function readStoredTheme(): AppTheme {
  if (typeof window === "undefined") return "dark";
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore storage errors
  }
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

export function applyAppTheme(next: AppTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (next === "light") {
    root.classList.remove("dark");
    root.classList.add("light");
    root.setAttribute("data-theme", "light");
    root.style.colorScheme = "light";
  } else {
    root.classList.remove("light");
    root.classList.add("dark");
    root.setAttribute("data-theme", "dark");
    root.style.colorScheme = "dark";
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
  return "dark";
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
      title={isLight ? "Beralih ke Mode Gelap" : "Beralih ke Mode Terang"}
      aria-label={isLight ? "Beralih ke Mode Gelap" : "Beralih ke Mode Terang"}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] text-xs font-medium text-[#D4D4E0] transition-colors hover:border-[#00D2FF]/40 hover:text-white",
        compact ? "h-8 w-8 p-0" : "h-8 px-2.5 sm:px-3",
        className
      )}
    >
      {isLight ? (
        <Moon className="h-3.5 w-3.5 shrink-0 text-[#00D2FF]" />
      ) : (
        <Sun className="h-3.5 w-3.5 shrink-0 text-amber-300" />
      )}
      {!compact && (
        <span className="hidden sm:inline">{isLight ? "Gelap" : "Terang"}</span>
      )}
    </button>
  );
}
