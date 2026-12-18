import React from "react";
import type { Metadata } from "next";
import "./globals.css";
import "./calpine-style.css";
import { getNavigationContent } from "@/lib/content-loader";
import { resolveThemeState, themeToCssVariables } from "@/lib/theme-engine";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FestivalDecorationLayer } from "@/components/decorations/FestivalDecorationLayer";
// import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
// import { AISearchAssistant } from "@/components/ai/AISearchAssistant";

export const metadata: Metadata = {
  title: {
    default: "Calpine Tech | Enterprise Digital Engineering & AI Solutions",
    template: "%s",
  },
  description:
    "Dynamic, JSON-driven corporate website platform for Calpine Tech with configurable festival themes and grounded AI RAG search.",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const navConfig = getNavigationContent();
  const initialThemeState = resolveThemeState();
  const cssVars = themeToCssVariables(
    initialThemeState.activeTheme
  ) as React.CSSProperties;

  return (
    <html
      lang="en"
      data-theme={initialThemeState.activeTheme.id}
      style={cssVars}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:ital,wght@0,100..900;1,100..900&family=Hedvig+Letters+Serif:opsz@12..24&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="flex min-h-screen flex-col antialiased"
        suppressHydrationWarning
      >
        <ThemeProvider initialState={initialThemeState}>
          <FestivalDecorationLayer />
          <Header config={navConfig} />
          <main className="relative z-10 flex-1">{children}</main>
          <Footer config={navConfig} />
          {/* <ThemeSwitcher /> */}
          {/* <AISearchAssistant config={navConfig.aiAssistant} /> */}
        </ThemeProvider>
      </body>
    </html>
  );
}
