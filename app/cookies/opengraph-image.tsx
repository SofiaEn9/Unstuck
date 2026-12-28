import { shareImage } from "../share-image";

export const alt = "Unstuck — Cookie Policy";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Cookie Policy", "Learn about saved selections and site data.", "document");
}
