import React from "react";
import type { Metadata } from "next";
import { getPageContent } from "@/lib/content-loader";
import { AboutUsPageContent } from "@/components/sections/AboutUsPageContent";

export function generateMetadata(): Metadata {
  const page = getPageContent("about");
  return {
    title: page.seo.title,
    description: page.seo.description,
    keywords: page.seo.keywords,
  };
}

export default function AboutPage() {
  return <AboutUsPageContent />;
}
