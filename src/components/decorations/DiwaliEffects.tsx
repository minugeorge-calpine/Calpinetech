"use client";

import React from "react";
import type { FestivalEffectConfig } from "@/types/theme";

const SPARKLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${(i * 6.3 + 3) % 96}%`,
  top: `${15 + ((i * 23) % 72)}%`,
  size: 4 + (i % 3) * 2,
  delay: `${(i * 0.45) % 4}s`,
}));

export default function DiwaliEffects({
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
      {/* Subtle Golden Ambient Corner Glows */}
      {config.effects.fireworks && (
        <>
          <div
            className={`absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl ${
              animated ? "festive-pulse" : ""
            }`}
            style={{
              background:
                "radial-gradient(circle, rgba(245,158,11,0.22) 0%, transparent 70%)",
            }}
          />
          <div
            className={`absolute -left-24 top-1/3 h-64 w-64 rounded-full blur-3xl ${
              animated ? "festive-pulse" : ""
            }`}
            style={{
              background:
                "radial-gradient(circle, rgba(217,119,6,0.16) 0%, transparent 70%)",
              animationDelay: "1.5s",
            }}
          />
        </>
      )}

      {/* Golden Floating Sparkles */}
      {config.effects.sparkles &&
        SPARKLES.map((sp) => (
          <span
            key={sp.id}
            className={`absolute rounded-full ${
              animated ? "festive-twinkle" : "opacity-35"
            }`}
            style={{
              left: sp.left,
              top: sp.top,
              width: sp.size,
              height: sp.size,
              backgroundColor: "#F59E0B",
              boxShadow: "0 0 10px 2px rgba(245, 158, 11, 0.65)",
              animationDelay: sp.delay,
            }}
          />
        ))}

      {/* Minimalist Glowing Diyas along bottom corners */}
      {config.effects.diyas && (
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-end gap-16 opacity-65">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="flex flex-col items-center">
              <span
                className={`mb-0.5 block h-3 w-2 rounded-full bg-amber-300 ${
                  animated ? "festive-flame" : ""
                }`}
                style={{
                  boxShadow: "0 0 12px 4px rgba(245, 158, 11, 0.7)",
                  animationDelay: `${idx * 0.4}s`,
                }}
              />
              <svg width="28" height="12" viewBox="0 0 28 12" fill="none">
                <path
                  d="M2 2C2 7.5 7 11 14 11C21 11 26 7.5 26 2H2Z"
                  fill="#B45309"
                />
                <path d="M5 2H23" stroke="#FCD34D" strokeWidth="1.5" />
              </svg>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
