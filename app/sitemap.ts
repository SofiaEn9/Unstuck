import type { MetadataRoute } from "next";
import { guides } from "./guides/guides-content";
import { absoluteUrl } from "./seo";
import { getToolkitContent } from "./toolkit-content";

// Read toolkits on each request so ones added in the admin appear right away.
export const dynamic = "force-dynamic";

const publicPages = [
  "/",
  "/tools",
  "/guides",
  "/check-in",
  "/focus",
  "/quick-reset",
  "/daily-rhythm",
  "/privacy-policy",
  "/terms",
  "/cookies",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { tools } = await getToolkitContent();
  return [
    ...[...publicPages, ...tools.map((tool) => `/toolkit/${tool.slug}`)].map((path) => ({
      url: absoluteUrl(path),
    })),
    ...guides.map((guide) => ({
      url: absoluteUrl(`/guides/${guide.slug}`),
      lastModified: guide.updated,
    })),
  ];
}
