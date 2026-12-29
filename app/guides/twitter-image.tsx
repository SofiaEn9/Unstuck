import { shareImage } from "../share-image";

export const alt = "Unstuck — Workday Guides";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Workday Guides", "Clear answers to common work problems.", "document");
}
