"use client";

import React from "react";
import type { FestivalEffectConfig } from "@/types/theme";

const PETALS = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  left: `${(i * 8.4 + 4) % 95}%`,
  color: i % 3 === 0 ? "#F59E0B" : i % 3 === 1 ? "#EA580C" : "#FEF3C7",
  duration: `${12 + (i % 5) * 2.5}s`,
  delay: `${(i * 1.1) % 7}s`,
}));

export default function OnamEffects({
  config,
  animated,
}: {
  config: FestivalEffectConfig;
  animated: boolean;
}) {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle Kasavu Gold Top Hairline */}
      <div
        className="h-1 w-full opacity-75"
        style={{
          background:
            "linear-gradient(90deg, #15803D, #C69214, #FDE68A, #C69214, #15803D)",
        }}
      />

      {/* Subtle Geometric Pookalam Corner Medallion */}
      {config.effects.pookalamPattern && (
        <svg
          width="160"
          height="160"
          viewBox="0 0 160 160"
          fill="none"
          className="absolute -bottom-16 -right-16 opacity-20"
        >
          <circle cx="80" cy="80" r="74" stroke="#C69214" strokeWidth="2" strokeDasharray="6 6" />
          <circle cx="80" cy="80" r="56" stroke="#EA580C" strokeWidth="3" />
          <circle cx="80" cy="80" r="38" stroke="#15803D" strokeWidth="2" />
          <circle cx="80" cy="80" r="18" fill="#F59E0B" fillOpacity="0.4" />
        </svg>
      )}

      {/* Gentle Floating Marigold & Jasmine Petals */}
      {config.effects.floralPetals &&
        animated &&
        PETALS.map((petal) => (
          <span
            key={petal.id}
            className="festive-fall absolute -top-4 rounded-full"
            style={{
              left: petal.left,
              width: 8,
              height: 5,
              backgroundColor: petal.color,
              opacity: 0.45,
              animationDuration: petal.duration,
              animationDelay: petal.delay,
            }}
          />
        ))}
    </div>
  );
}
