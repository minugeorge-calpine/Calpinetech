export type FestivalType = "none" | "christmas" | "diwali" | "onam" | "newyear";

export interface ThemeColors {
  primary: string;
  primaryHover: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentSoft: string;
  background: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  textMuted: string;
  border: string;
  headerBg: string;
  headerText: string;
  footerBg: string;
  footerText: string;
  heroGradientFrom: string;
  heroGradientVia: string;
  heroGradientTo: string;
}

export interface ThemeTypography {
  headingFont: string;
  bodyFont: string;
  headingWeight: string;
  letterSpacing: string;
}

export interface ThemeStyles {
  buttonRadius: string;
  cardRadius: string;
  borderStyle: string;
  shadowStyle: string;
  backgroundPattern: "grid" | "dots" | "radial" | "pookalam" | "festive-stars" | "none";
}

export interface FestivalEffectConfig {
  type: FestivalType;
  bannerText?: string;
  badgeIcon?: string;
  intensity: "subtle" | "moderate";
  effects: {
    snowflakes?: boolean;
    stars?: boolean;
    glowingLights?: boolean;
    diyas?: boolean;
    sparkles?: boolean;
    fireworks?: boolean;
    floralPetals?: boolean;
    pookalamPattern?: boolean;
    confetti?: boolean;
    countdown?: {
      enabled: boolean;
      targetDate: string;
      label: string;
    };
  };
  assets?: {
    cornerIllustration?: string;
    accentColor?: string;
  };
}

export interface ThemeDefinition {
  id: string;
  name: string;
  description: string;
  badge?: string;
  colors: ThemeColors;
  typography: ThemeTypography;
  styles: ThemeStyles;
  decorations: FestivalEffectConfig;
}

export interface ThemeScheduleRule {
  themeId: string;
  name: string;
  startMonthDay: string; // "MM-DD"
  endMonthDay: string;   // "MM-DD"
}

export interface ThemeControlConfig {
  activeTheme: string;
  enableAnimations: boolean;
  enableDecorations: boolean;
  autoScheduleEnabled: boolean;
  schedule: ThemeScheduleRule[];
}

export interface ResolvedThemeState {
  activeTheme: ThemeDefinition;
  allThemes: ThemeDefinition[];
  enableAnimations: boolean;
  enableDecorations: boolean;
  autoScheduleEnabled: boolean;
  resolvedBy: "manual" | "schedule" | "fallback";
}
