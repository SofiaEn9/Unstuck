import { shareImage } from "../share-image";

export const alt = "Unstuck — Privacy Policy";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Privacy Policy", "Understand how Unstuck handles information.", "document");
}
