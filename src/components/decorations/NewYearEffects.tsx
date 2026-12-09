"use client";

import React, { useEffect, useState } from "react";
import type { FestivalEffectConfig } from "@/types/theme";

const CONFETTI = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${(i * 6.2 + 2) % 96}%`,
  color: i % 3 === 0 ? "#EAB308" : i % 3 === 1 ? "#818CF8" : "#F8FAFC",
  duration: `${9 + (i % 5) * 2}s`,
  delay: `${(i * 0.8) % 6}s`,
}));

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeLeft(targetIso: string): TimeLeft | null {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) return null;
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function NewYearEffects({
  config,
  animated,
}: {
  config: FestivalEffectConfig;
  animated: boolean;
}) {
  const countdown = config.effects.countdown;
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(() =>
    countdown?.enabled && countdown.targetDate
      ? getTimeLeft(countdown.targetDate)
      : null
  );

  useEffect(() => {
    if (!countdown?.enabled || !countdown.targetDate) return;
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft(countdown.targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  return (
    <>
      <div
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
        aria-hidden="true"
      >
        {config.effects.confetti &&
          animated &&
          CONFETTI.map((piece) => (
            <span
              key={piece.id}
              className="festive-fall absolute -top-4 rounded-sm"
              style={{
                left: piece.left,
                width: 6,
                height: 10,
                backgroundColor: piece.color,
                opacity: 0.42,
                animationDuration: piece.duration,
                animationDelay: piece.delay,
              }}
            />
          ))}
      </div>

      {countdown?.enabled && timeLeft && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-30 hidden -translate-x-1/2 md:block">
          <div className="flex items-center gap-3 rounded-full border border-indigo-400/30 bg-[#0E0D26]/90 px-4 py-1.5 text-xs text-white shadow-lg backdrop-blur-md">
            <span className="font-semibold text-amber-400">
              {countdown.label}
            </span>
            <span className="font-mono text-white/90">
              {timeLeft.days}d : {String(timeLeft.hours).padStart(2, "0")}h :{" "}
              {String(timeLeft.minutes).padStart(2, "0")}m :{" "}
              {String(timeLeft.seconds).padStart(2, "0")}s
            </span>
          </div>
        </div>
      )}
    </>
  );
}
