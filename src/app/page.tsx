import React from "react";
import type { Metadata } from "next";
import { getPageContent } from "@/lib/content-loader";
import { SectionRenderer } from "@/components/sections/SectionRenderer";

export function generateMetadata(): Metadata {
  const page = getPageContent("home");
  return {
    title: page.seo.title,
    description: page.seo.description,
    keywords: page.seo.keywords,
  };
}

export default function HomePage() {
  const page = getPageContent("home");
  return <SectionRenderer sections={page.sections} />;
}
