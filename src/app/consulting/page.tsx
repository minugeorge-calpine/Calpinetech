import React from "react";
import type { Metadata } from "next";
import { getPageContent } from "@/lib/content-loader";
import { SectionRenderer } from "@/components/sections/SectionRenderer";

export function generateMetadata(): Metadata {
  const page = getPageContent("consulting");
  return {
    title: page.seo.title,
    description: page.seo.description,
    keywords: page.seo.keywords,
  };
}

export default function ConsultingPage() {
  const page = getPageContent("consulting");
  return <SectionRenderer sections={page.sections} />;
}
