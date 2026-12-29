import type { Metadata } from "next";

export const siteName = "Unstuck";
export const homeTitle = "Unstuck | Practical Tools for Stress and Focus at Work";
export const siteDescription =
  "Get unstuck at work with practical tools for focus, stress, feedback and difficult conversations. Take a quick check-in or try a short guided exercise.";

// The public address of the live site. Vercel supplies its own production
// domain, so NEXT_PUBLIC_SITE_URL is only needed elsewhere or to override it.
const configuredUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined);

// Canonical links and structured data are left out when the address is unknown,
// because pointing search engines at localhost would harm the live site.
export const hasSiteUrl = Boolean(configuredUrl);
export const siteUrl = new URL(configuredUrl ?? "http://localhost:3000").origin;

export function absoluteUrl(path: string) {
  return new URL(path, siteUrl).toString();
}

type PageSeo = {
  title: string;
  description: string;
  path: string;
  /** Describes the share image, for pages whose image file cannot name its own content. */
  imageAlt?: string;
  /** Set to false for personal pages that should stay out of search results. */
  index?: boolean;
};

export function pageMetadata({ title, description, path, imageAlt, index = true }: PageSeo): Metadata {
  const fullTitle = `${title} | ${siteName}`;
  const image = (file: string) =>
    imageAlt ? { images: [{ url: `${path}/${file}`, width: 1200, height: 630, alt: imageAlt, type: "image/png" }] } : {};
  return {
    title: fullTitle,
    description,
    ...(hasSiteUrl && index ? { alternates: { canonical: path } } : {}),
    ...(index ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      title: fullTitle,
      description,
      siteName,
      locale: "en_US",
      type: "website",
      ...(hasSiteUrl ? { url: path } : {}),
      ...image("opengraph-image"),
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, ...image("twitter-image") },
  };
}

export function breadcrumbList(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
