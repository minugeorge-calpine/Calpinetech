"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LinkItem } from "@/types/content";

interface NavigationProps {
  links: LinkItem[];
  mobile?: boolean;
  onNavigate?: () => void;
}

export function Navigation({
  links,
  mobile = false,
  onNavigate,
}: NavigationProps) {
  const pathname = usePathname();

  if (mobile) {
    return (
      <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
        {links.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[var(--theme-accent-soft)] text-[var(--theme-primary)]"
                  : "text-[var(--theme-text)] hover:bg-[var(--theme-surface)]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav aria-label="Primary Navigation" className="hidden items-center gap-1 md:flex">
      {links.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              isActive
                ? "text-[var(--theme-primary)]"
                : "text-[var(--theme-header-text)]/80 hover:text-[var(--theme-primary)]"
            }`}
          >
            {item.label}
            {isActive && (
              <span
                className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-[var(--theme-primary)]"
                aria-hidden="true"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
