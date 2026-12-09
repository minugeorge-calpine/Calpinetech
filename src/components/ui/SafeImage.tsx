"use client";

import React, { useState } from "react";
import { ImageOff } from "lucide-react";

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
}

export function SafeImage({
  src,
  alt,
  className = "",
  width,
  height,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] p-6 text-center text-xs text-[var(--theme-text-muted)] ${className}`}
      >
        <ImageOff className="h-6 w-6 opacity-60" aria-hidden="true" />
        <span>{alt}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
