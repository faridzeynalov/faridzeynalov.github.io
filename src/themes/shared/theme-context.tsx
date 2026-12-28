"use client";

import { createContext, use, useEffect, type ReactNode } from "react";
import type { ThemeId } from "@/themes/registry";

const ThemeContext = createContext<ThemeId | null>(null);

/** Tells Client Components which design surrounds them. */
export function ThemeProvider({ theme, children }: { theme: ThemeId; children: ReactNode }) {
  return <ThemeContext value={theme}>{children}</ThemeContext>;
}

export const useThemeId = () => use(ThemeContext);

const RELOAD_KEY = "fz-theme-reload";

/**
 * A tab that was open when the live design changed keeps its old header and footer, and would
 * fetch the next page in the new design. This notices the mismatch and loads the page whole.
 */
export function ThemeGuard({ theme }: { theme: ThemeId }) {
  const around = useThemeId();
  useEffect(() => {
    if (!around || around === theme) return;
    try {
      // Once a minute at most, should the two ever disagree on a fresh load.
      const last = Number(sessionStorage.getItem(RELOAD_KEY));
      if (Date.now() - last < 60_000) return;
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    } catch {
      return;
    }
    window.location.reload();
  }, [around, theme]);
  return null;
}
