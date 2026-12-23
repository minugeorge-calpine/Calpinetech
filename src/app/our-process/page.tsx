import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getOurProcessContent } from "@/lib/content-loader";
import { OurProcessClient } from "@/components/sections/OurProcessClient";

export function generateMetadata(): Metadata {
  const data = getOurProcessContent();
  return {
    title:
      data?.metaTitle ??
      "Our Process · From the First Question to Lasting Impact | Calpine Tech",
    description:
      data?.metaDescription ??
      "Consulting, thoughtful design, and reliable engineering — turning strategic enterprise requirements into scalable, dependable digital products.",
  };
}

export default function OurProcessPage() {
  const data = getOurProcessContent();
  if (!data) return null;

  return (
    <Suspense fallback={null}>
      <OurProcessClient data={data} />
    </Suspense>
  );
}
