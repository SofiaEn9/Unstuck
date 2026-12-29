// The Stripe Payment Link behind "Buy me a coffee". The button stays hidden
// until a valid link is set, so a typo cannot send people to another site.
export function getCoffeeLink() {
  const value = process.env.COFFEE_PAYMENT_LINK?.trim();
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  return url.origin === "https://buy.stripe.com" && url.pathname !== "/" ? url.toString() : null;
}

// Stripe test links cannot take real payments, so the footer labels them as a demo.
export function isTestLink(link: string) {
  return new URL(link).pathname.startsWith("/test_");
}
