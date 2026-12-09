"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { X, Expand } from "lucide-react";
import type { GalleryItem, GallerySectionData } from "@/types/content";
import { SafeImage } from "@/components/ui/SafeImage";
import { useTheme } from "@/components/theme/ThemeProvider";

export function GallerySection({ data }: { data: GallerySectionData }) {
  const { effectiveAnimations } = useTheme();
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  return (
    <section id={data.id} className="bg-[var(--theme-bg)] py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          {data.eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--theme-primary)]">
              {data.eyebrow}
            </p>
          )}
          <h2
            className="mt-2.5 text-3xl font-bold tracking-tight text-[var(--theme-text)] sm:text-4xl"
            style={{
              fontFamily: "var(--theme-heading-font)",
              letterSpacing: "var(--theme-letter-spacing)",
            }}
          >
            {data.title}
          </h2>
          {data.subtitle && (
            <p className="mt-4 text-base text-[var(--theme-text-muted)]">
              {data.subtitle}
            </p>
          )}
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {data.items.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={effectiveAnimations ? { opacity: 0, y: 14 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="group overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-surface)] transition-all hover:-translate-y-1"
              style={{
                borderRadius: "var(--theme-card-radius)",
                boxShadow: "var(--theme-shadow)",
              }}
            >
              <button
                type="button"
                onClick={() => setSelected(item)}
                className="relative block w-full overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)]"
                aria-label={`Inspect ${item.title}`}
              >
                <SafeImage
                  src={item.image}
                  alt={item.alt}
                  className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <Expand className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
              <div className="p-6">
                <span
                  className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-[var(--theme-primary)]"
                  style={{ backgroundColor: "var(--theme-accent-soft)" }}
                >
                  {item.category}
                </span>
                <h3
                  className="mt-3 text-lg font-bold text-[var(--theme-text)]"
                  style={{ fontFamily: "var(--theme-heading-font)" }}
                >
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--theme-text-muted)]">
                  {item.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-bg)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close preview"
              className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <X className="h-4 w-4" />
            </button>
            <SafeImage
              src={selected.image}
              alt={selected.alt}
              className="max-h-[70vh] w-full object-contain bg-[#0B132B]"
            />
            <div className="p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--theme-primary)]">
                {selected.category}
              </p>
              <h3 className="mt-1 text-xl font-bold text-[var(--theme-text)]">
                {selected.title}
              </h3>
              <p className="mt-2 text-sm text-[var(--theme-text-muted)]">
                {selected.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
