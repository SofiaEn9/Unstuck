import { shareImage } from "../share-image";

export const alt = "Unstuck — Cookies and Browser Storage";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Cookies and Browser Storage", "Learn about saved selections and site data.", "document");
}
