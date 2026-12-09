import fs from "fs";
import path from "path";
import type {
  ResolvedThemeState,
  ThemeControlConfig,
  ThemeDefinition,
  ThemeScheduleRule,
} from "@/types/theme";

const THEMES_DIR = path.join(process.cwd(), "themes");
const THEME_CONTROL_PATH = path.join(process.cwd(), "config", "theme.config.json");

export const FALLBACK_THEME: ThemeDefinition = {
  id: "default",
  name: "Corporate Default",
  description: "Fallback corporate theme.",
  colors: {
    primary: "#1D4ED8",
    primaryHover: "#1E40AF",
    primaryForeground: "#FFFFFF",
    secondary: "#0F172A",
    secondaryForeground: "#F8FAFC",
    accent: "#0EA5E9",
    accentSoft: "#EFF6FF",
    background: "#FFFFFF",
    surface: "#F8FAFC",
    surfaceMuted: "#F1F5F9",
    text: "#0F172A",
    textMuted: "#475569",
    border: "#E2E8F0",
    headerBg: "rgba(255, 255, 255, 0.90)",
    headerText: "#0F172A",
    footerBg: "#0B132B",
    footerText: "#E2E8F0",
    heroGradientFrom: "#0B132B",
    heroGradientVia: "#13294B",
    heroGradientTo: "#1E3A8A",
  },
  typography: {
    headingFont: "var(--font-jakarta), system-ui, sans-serif",
    bodyFont: "var(--font-inter), system-ui, sans-serif",
    headingWeight: "700",
    letterSpacing: "-0.02em",
  },
  styles: {
    buttonRadius: "0.625rem",
    cardRadius: "1rem",
    borderStyle: "1px solid var(--theme-border)",
    shadowStyle: "0 10px 30px -12px rgba(15, 23, 42, 0.12)",
    backgroundPattern: "grid",
  },
  decorations: {
    type: "none",
    intensity: "subtle",
    effects: {},
  },
};

function mergeThemeWithFallback(raw: Partial<ThemeDefinition>): ThemeDefinition {
  return {
    id: raw.id ?? "default",
    name: raw.name ?? "Custom Theme",
    description: raw.description ?? "",
    badge: raw.badge,
    colors: { ...FALLBACK_THEME.colors, ...(raw.colors ?? {}) },
    typography: { ...FALLBACK_THEME.typography, ...(raw.typography ?? {}) },
    styles: { ...FALLBACK_THEME.styles, ...(raw.styles ?? {}) },
    decorations: {
      ...FALLBACK_THEME.decorations,
      ...(raw.decorations ?? {}),
      effects: { ...(raw.decorations?.effects ?? {}) },
    },
  };
}

export function loadAllThemes(): ThemeDefinition[] {
  try {
    if (!fs.existsSync(THEMES_DIR)) {
      return [FALLBACK_THEME];
    }
    const files = fs
      .readdirSync(THEMES_DIR)
      .filter((file) => file.endsWith(".json"));

    const themes: ThemeDefinition[] = [];
    for (const file of files) {
      try {
        const raw = JSON.parse(
          fs.readFileSync(path.join(THEMES_DIR, file), "utf-8")
        ) as Partial<ThemeDefinition>;
        themes.push(mergeThemeWithFallback(raw));
      } catch (err) {
        console.error(`[theme-engine] Invalid theme file ${file}:`, err);
      }
    }

    if (themes.length === 0) return [FALLBACK_THEME];

    // Keep "default" first for clean ordering
    return themes.sort((a, b) => {
      if (a.id === "default") return -1;
      if (b.id === "default") return 1;
      return a.name.localeCompare(b.name);
    });
  } catch (err) {
    console.error("[theme-engine] Failed to load themes directory:", err);
    return [FALLBACK_THEME];
  }
}

export function loadThemeControlConfig(): ThemeControlConfig {
  try {
    if (!fs.existsSync(THEME_CONTROL_PATH)) {
      return {
        activeTheme: "default",
        enableAnimations: true,
        enableDecorations: true,
        autoScheduleEnabled: false,
        schedule: [],
      };
    }
    const parsed = JSON.parse(
      fs.readFileSync(THEME_CONTROL_PATH, "utf-8")
    ) as Partial<ThemeControlConfig>;
    return {
      activeTheme: parsed.activeTheme ?? "default",
      enableAnimations: parsed.enableAnimations ?? true,
      enableDecorations: parsed.enableDecorations ?? true,
      autoScheduleEnabled: parsed.autoScheduleEnabled ?? false,
      schedule: Array.isArray(parsed.schedule) ? parsed.schedule : [],
    };
  } catch (err) {
    console.error("[theme-engine] Failed to read theme.config.json:", err);
    return {
      activeTheme: "default",
      enableAnimations: true,
      enableDecorations: true,
      autoScheduleEnabled: false,
      schedule: [],
    };
  }
}

/**
 * Matches an MM-DD range including year-wrap ranges (e.g. 12-27 to 01-05).
 */
export function matchScheduledTheme(
  rules: ThemeScheduleRule[],
  now: Date = new Date()
): string | null {
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const current = `${mm}-${dd}`;

  for (const rule of rules) {
    const start = rule.startMonthDay;
    const end = rule.endMonthDay;
    if (!start || !end) continue;

    if (start <= end) {
      if (current >= start && current <= end) {
        return rule.themeId;
      }
    } else {
      // Wraps around New Year (e.g. 12-27 to 01-05)
      if (current >= start || current <= end) {
        return rule.themeId;
      }
    }
  }
  return null;
}

export function resolveThemeState(now: Date = new Date()): ResolvedThemeState {
  const allThemes = loadAllThemes();
  const control = loadThemeControlConfig();

  let targetId = control.activeTheme;
  let resolvedBy: "manual" | "schedule" | "fallback" = "manual";

  if (control.autoScheduleEnabled && control.schedule.length > 0) {
    const scheduledId = matchScheduledTheme(control.schedule, now);
    if (scheduledId) {
      targetId = scheduledId;
      resolvedBy = "schedule";
    }
  }

  const matched = allThemes.find((t) => t.id === targetId);
  if (!matched) {
    const defaultTheme =
      allThemes.find((t) => t.id === "default") ?? FALLBACK_THEME;
    return {
      activeTheme: defaultTheme,
      allThemes,
      enableAnimations: control.enableAnimations,
      enableDecorations: control.enableDecorations,
      autoScheduleEnabled: control.autoScheduleEnabled,
      resolvedBy: "fallback",
    };
  }

  return {
    activeTheme: matched,
    allThemes,
    enableAnimations: control.enableAnimations,
    enableDecorations: control.enableDecorations,
    autoScheduleEnabled: control.autoScheduleEnabled,
    resolvedBy,
  };
}

export function themeToCssVariables(theme: ThemeDefinition): Record<string, string> {
  return {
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
}
