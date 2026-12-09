import React from "react";
import type { Metadata } from "next";
import { getPageContent } from "@/lib/content-loader";
import { SectionRenderer } from "@/components/sections/SectionRenderer";

export function generateMetadata(): Metadata {
  const page = getPageContent("engineering");
  return {
    title: page.seo.title,
    description: page.seo.description,
    keywords: page.seo.keywords,
  };
}

export default function EngineeringPage() {
  const page = getPageContent("engineering");
  return <SectionRenderer sections={page.sections} />;
}
