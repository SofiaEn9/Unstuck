import { shareImage } from "../share-image";

export const alt = "Unstuck — Terms of Use";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Terms of Use", "Read the terms for using Unstuck’s tools.", "document");
}
