import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { PROGRAM_PAGES } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    ...PROGRAM_PAGES.map((p) => ({ url: `${SITE_URL}/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.9 })),
  ];
}
