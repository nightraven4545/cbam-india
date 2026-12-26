import type { MetadataRoute } from "next";

export const dynamic = "force-static";
const BASE = "https://cbam-india.vercel.app";
const PAGES = ["", "changes", "approach", "industry", "model", "roadmap", "desk", "policy", "esg", "case-study", "deck", "methodology", "sources", "one-pager"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p, i) => ({ url: `${BASE}/${p}`, lastModified: new Date("2026-12-26"), changeFrequency: "monthly", priority: i === 0 ? 1 : i < 8 ? 0.8 : 0.5 }));
}
