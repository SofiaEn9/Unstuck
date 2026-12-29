// Google's free Gemini plan does not allow offering the app in the EEA, the UK or
// Switzerland. After moving to a paid plan, this file and its uses can be removed.
const blockedCountries = new Set([
  // European Union
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  // EU regions with their own country code: Åland and French overseas regions
  "AX", "GF", "GP", "MF", "MQ", "RE", "YT",
  // Rest of the EEA, then the UK and Switzerland
  "IS", "LI", "NO", "GB", "CH",
]);

// Vercel sets this from the visitor's IP address, and visitors cannot override it.
export const countryHeader = "x-vercel-ip-country";

// An unknown country counts as blocked, except during local development.
export function countryAllowsHelper(country: string | null, development: boolean) {
  return country ? !blockedCountries.has(country.toUpperCase()) : development;
}
