import { shareImage } from "../../share-image";

export const alt = "Unstuck — Feedback Administration";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Feedback Administration", "Read toolkit feedback.", "admin");
}
