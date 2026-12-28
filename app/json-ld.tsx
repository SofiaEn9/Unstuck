import { hasSiteUrl } from "./seo";

// Structured data that helps search engines understand a page.
export function JsonLd({ data }: { data: object }) {
  if (!hasSiteUrl) return null;
  return (
    <script
      type="application/ld+json"
      // Escaping "<" stops saved content from closing the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
