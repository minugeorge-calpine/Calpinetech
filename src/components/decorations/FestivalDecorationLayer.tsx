"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useTheme } from "@/components/theme/ThemeProvider";

// Lazy-load festival decoration bundles only when that theme is active
const ChristmasEffects = dynamic(() => import("./ChristmasEffects"), {
  ssr: false,
});
const DiwaliEffects = dynamic(() => import("./DiwaliEffects"), {
  ssr: false,
});
const OnamEffects = dynamic(() => import("./OnamEffects"), {
  ssr: false,
});
const NewYearEffects = dynamic(() => import("./NewYearEffects"), {
  ssr: false,
});

export function FestivalDecorationLayer() {
  const { activeTheme, enableDecorations, effectiveAnimations } = useTheme();

  if (!enableDecorations) return null;

  const config = activeTheme.decorations;
  if (!config || config.type === "none") return null;

  switch (config.type) {
    case "christmas":
      return (
        <ChristmasEffects config={config} animated={effectiveAnimations} />
      );
    case "diwali":
      return <DiwaliEffects config={config} animated={effectiveAnimations} />;
    case "onam":
      return <OnamEffects config={config} animated={effectiveAnimations} />;
    case "newyear":
      return <NewYearEffects config={config} animated={effectiveAnimations} />;
    default:
      return null;
  }
}
