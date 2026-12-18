"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { Palette, Sparkles, X, RotateCcw, Check } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeSwitcher() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const {
    activeTheme,
    allThemes,
    enableAnimations,
    enableDecorations,
    prefersReducedMotion,
    resolvedBy,
    setActiveThemeId,
    setEnableAnimations,
    setEnableDecorations,
    resetToConfigDefault,
  } = useTheme();

  if (pathname === "/") {
    return null;
  }

  return (
    <div className="fixed bottom-5 left-5 z-40">
      {open && (
        <div
          role="dialog"
          aria-label="Theme Engine Controls"
          className="mb-3 w-80 overflow-hidden rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-bg)] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-3">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-[var(--theme-primary)]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--theme-text)]">
                Theme Engine
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close theme switcher"
              className="rounded-md p-1 text-[var(--theme-text-muted)] hover:bg-[var(--theme-surface-muted)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-4">
            <div className="mb-3 flex items-center justify-between text-[11px] text-[var(--theme-text-muted)]">
              <span>
                Source:{" "}
                <strong className="capitalize text-[var(--theme-text)]">
                  {resolvedBy}
                </strong>
              </span>
              {resolvedBy === "preview" && (
                <button
                  type="button"
                  onClick={resetToConfigDefault}
                  className="inline-flex items-center gap-1 font-semibold text-[var(--theme-primary)] hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              {allThemes.map((theme) => {
                const isSelected = theme.id === activeTheme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setActiveThemeId(theme.id)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-colors ${
                      isSelected
                        ? "border-[var(--theme-primary)] bg-[var(--theme-accent-soft)]"
                        : "border-[var(--theme-border)] bg-[var(--theme-bg)] hover:bg-[var(--theme-surface)]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-4 w-4 rounded-full border border-black/10"
                        style={{
                          background: `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.accent})`,
                        }}
                      />
                      <div>
                        <div className="text-xs font-semibold text-[var(--theme-text)]">
                          {theme.name}
                        </div>
                        {theme.badge && (
                          <div className="text-[10px] text-[var(--theme-text-muted)]">
                            {theme.badge}
                          </div>
                        )}
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="h-4 w-4 text-[var(--theme-primary)]" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 space-y-2.5 border-t border-[var(--theme-border)] pt-3.5 text-xs">
              <label className="flex cursor-pointer items-center justify-between">
                <span className="font-medium text-[var(--theme-text)]">
                  Festival Decorations
                </span>
                <input
                  type="checkbox"
                  checked={enableDecorations}
                  onChange={(e) => setEnableDecorations(e.target.checked)}
                  className="h-4 w-4 accent-[var(--theme-primary)]"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between">
                <span className="font-medium text-[var(--theme-text)]">
                  Animations
                </span>
                <input
                  type="checkbox"
                  checked={enableAnimations}
                  onChange={(e) => setEnableAnimations(e.target.checked)}
                  className="h-4 w-4 accent-[var(--theme-primary)]"
                />
              </label>
              {prefersReducedMotion && (
                <p className="rounded-lg bg-[var(--theme-surface)] p-2 text-[11px] text-[var(--theme-text-muted)]">
                  OS reduced-motion preference is active; animations are paused.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-full border border-[var(--theme-border)] bg-[var(--theme-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--theme-text)] shadow-lg transition-transform hover:-translate-y-0.5"
        aria-label="Open Theme Switcher"
        suppressHydrationWarning
      >
        <Sparkles className="h-3.5 w-3.5 text-[var(--theme-primary)]" />
        <span>Theme: {activeTheme.name}</span>
      </button>
    </div>
  );
}
