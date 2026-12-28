import type { MetadataRoute } from "next";
import { absoluteUrl, hasSiteUrl } from "./seo";

// Admin and personal pages are not blocked here: crawlers have to open them to
// see their noindex tag.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/auth/"] },
    ...(hasSiteUrl ? { sitemap: absoluteUrl("/sitemap.xml") } : {}),
  };
}
