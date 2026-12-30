import { headers } from "next/headers";
import Script from "next/script";
import { hasSiteUrl, siteUrl } from "./seo";

// Not a secret: Umami shows this ID in the HTML of every tracked page.
const websiteId = "3022ee4a-1019-44c5-8026-73f81cd963db";

export async function Analytics() {
  // The live address is unknown in local development, so nothing is tracked there.
  if (!hasSiteUrl) return null;

  // Count visits only on the live domain, with or without "www".
  const domain = new URL(siteUrl).hostname.replace(/^www\./, "");
  return (
    <Script
      nonce={(await headers()).get("x-nonce") ?? undefined}
      src="https://cloud.umami.is/script.js"
      data-website-id={websiteId}
      data-domains={`${domain},www.${domain}`}
      // Admin searches put names and email addresses in the page address.
      data-exclude-search="true"
    />
  );
}
