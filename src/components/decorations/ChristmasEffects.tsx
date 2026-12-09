"use client";

import React from "react";
import type { FestivalEffectConfig } from "@/types/theme";

const SNOWFLAKES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 5.7 + 2) % 98}%`,
  size: 4 + (i % 4) * 2,
  duration: `${10 + (i % 6) * 2.5}s`,
  delay: `${(i * 0.9) % 8}s`,
  opacity: 0.28 + (i % 4) * 0.12,
}));

const STARS = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  left: `${8 + i * 9}%`,
  top: `${12 + ((i * 19) % 32)}%`,
  delay: `${(i * 0.6) % 4}s`,
}));

export default function ChristmasEffects({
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
      {/* Subtle Top String Lights */}
      {config.effects.glowingLights && (
        <div className="flex w-full justify-around px-6 pt-1 opacity-75">
          {Array.from({ length: 14 }, (_, idx) => {
            const colors = ["#D4AF37", "#EF4444", "#22C55E", "#FDE68A"];
            const color = colors[idx % colors.length];
            return (
              <span
                key={idx}
                className={animated ? "festive-twinkle" : ""}
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "9999px",
                  backgroundColor: color,
                  boxShadow: `0 0 10px 2px ${color}`,
                  animationDelay: `${idx * 0.25}s`,
                }}
              />
            );
          })}
        </div>
      )}

      {/* Twinkling Stars */}
      {config.effects.stars &&
        STARS.map((star) => (
          <svg
            key={star.id}
            viewBox="0 0 24 24"
            width={14}
            height={14}
            className={`absolute ${animated ? "festive-twinkle" : "opacity-40"}`}
            style={{
              left: star.left,
              top: star.top,
              animationDelay: star.delay,
              color: config.assets?.accentColor ?? "#D4AF37",
            }}
            fill="currentColor"
          >
            <path d="M12 2L14.4 9.2L22 12L14.4 14.8L12 22L9.6 14.8L2 12L9.6 9.2L12 2Z" />
          </svg>
        ))}

      {/* Lightweight Falling Snowflakes */}
      {config.effects.snowflakes &&
        animated &&
        SNOWFLAKES.map((flake) => (
          <span
            key={flake.id}
            className="festive-fall absolute -top-4 rounded-full bg-white"
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
              boxShadow: "0 0 6px rgba(212, 175, 55, 0.35)",
              animationDuration: flake.duration,
              animationDelay: flake.delay,
            }}
          />
        ))}
    </div>
  );
}
