"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ResolvedThemeState, ThemeDefinition } from "@/types/theme";

interface ThemeContextValue {
  activeTheme: ThemeDefinition;
  allThemes: ThemeDefinition[];
  enableAnimations: boolean;
  enableDecorations: boolean;
  prefersReducedMotion: boolean;
  effectiveAnimations: boolean;
  resolvedBy: "manual" | "schedule" | "fallback" | "preview";
  setActiveThemeId: (id: string) => void;
  setEnableAnimations: (enabled: boolean) => void;
  setEnableDecorations: (enabled: boolean) => void;
  resetToConfigDefault: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "calpine_theme_preview_v1";

interface StoredPreview {
  themeId?: string;
  enableAnimations?: boolean;
  enableDecorations?: boolean;
}

function applyThemeCssVars(theme: ThemeDefinition) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const vars: Record<string, string> = {
    "--theme-primary": theme.colors.primary,
    "--theme-primary-hover": theme.colors.primaryHover,
    "--theme-primary-fg": theme.colors.primaryForeground,
    "--theme-secondary": theme.colors.secondary,
    "--theme-secondary-fg": theme.colors.secondaryForeground,
    "--theme-accent": theme.colors.accent,
    "--theme-accent-soft": theme.colors.accentSoft,
    "--theme-bg": theme.colors.background,
    "--theme-surface": theme.colors.surface,
    "--theme-surface-muted": theme.colors.surfaceMuted,
    "--theme-text": theme.colors.text,
    "--theme-text-muted": theme.colors.textMuted,
    "--theme-border": theme.colors.border,
    "--theme-header-bg": theme.colors.headerBg,
    "--theme-header-text": theme.colors.headerText,
    "--theme-footer-bg": theme.colors.footerBg,
    "--theme-footer-text": theme.colors.footerText,
    "--theme-hero-from": theme.colors.heroGradientFrom,
    "--theme-hero-via": theme.colors.heroGradientVia,
    "--theme-hero-to": theme.colors.heroGradientTo,
    "--theme-heading-font": theme.typography.headingFont,
    "--theme-body-font": theme.typography.bodyFont,
    "--theme-heading-weight": theme.typography.headingWeight,
    "--theme-letter-spacing": theme.typography.letterSpacing,
    "--theme-btn-radius": theme.styles.buttonRadius,
    "--theme-card-radius": theme.styles.cardRadius,
    "--theme-shadow": theme.styles.shadowStyle,
  };

  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
  root.setAttribute("data-theme", theme.id);
  root.setAttribute("data-pattern", theme.styles.backgroundPattern);
}

export function ThemeProvider({
  initialState,
  children,
}: {
  initialState: ResolvedThemeState;
  children: React.ReactNode;
}) {
  const [themeId, setThemeId] = useState<string>(initialState.activeTheme.id);
  const [enableAnimations, setEnableAnimationsState] = useState<boolean>(
    initialState.enableAnimations
  );
  const [enableDecorations, setEnableDecorationsState] = useState<boolean>(
    initialState.enableDecorations
  );
  const [isPreviewOverride, setIsPreviewOverride] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Detect OS reduced-motion preference
  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(media.matches);
    const handler = (event: MediaQueryListEvent) =>
      setPrefersReducedMotion(event.matches);
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, []);

  // Restore session preview override if user switched themes via ThemeSwitcher
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved) as StoredPreview;
      if (
        parsed.themeId &&
        initialState.allThemes.some((t) => t.id === parsed.themeId)
      ) {
        setThemeId(parsed.themeId);
        setIsPreviewOverride(true);
      }
      if (typeof parsed.enableAnimations === "boolean") {
        setEnableAnimationsState(parsed.enableAnimations);
      }
      if (typeof parsed.enableDecorations === "boolean") {
        setEnableDecorationsState(parsed.enableDecorations);
      }
    } catch {
      // Ignore storage errors
    }
  }, [initialState.allThemes]);

  const activeTheme = useMemo(() => {
    return (
      initialState.allThemes.find((t) => t.id === themeId) ??
      initialState.activeTheme
    );
  }, [initialState.allThemes, initialState.activeTheme, themeId]);

  useEffect(() => {
    applyThemeCssVars(activeTheme);
  }, [activeTheme]);

  const persistPreview = (next: StoredPreview) => {
    if (typeof window === "undefined") return;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const setActiveThemeId = (nextId: string) => {
    setThemeId(nextId);
    setIsPreviewOverride(true);
    persistPreview({
      themeId: nextId,
      enableAnimations,
      enableDecorations,
    });
  };

  const setEnableAnimations = (enabled: boolean) => {
    setEnableAnimationsState(enabled);
    persistPreview({
      themeId,
      enableAnimations: enabled,
      enableDecorations,
    });
  };

  const setEnableDecorations = (enabled: boolean) => {
    setEnableDecorationsState(enabled);
    persistPreview({
      themeId,
      enableAnimations,
      enableDecorations: enabled,
    });
  };

  const resetToConfigDefault = () => {
    setThemeId(initialState.activeTheme.id);
    setEnableAnimationsState(initialState.enableAnimations);
    setEnableDecorationsState(initialState.enableDecorations);
    setIsPreviewOverride(false);
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(STORAGE_KEY);
    }
  };

  const value: ThemeContextValue = {
    activeTheme,
    allThemes: initialState.allThemes,
    enableAnimations,
    enableDecorations,
    prefersReducedMotion,
    effectiveAnimations: enableAnimations && !prefersReducedMotion,
    resolvedBy: isPreviewOverride ? "preview" : initialState.resolvedBy,
    setActiveThemeId,
    setEnableAnimations,
    setEnableDecorations,
    resetToConfigDefault,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
