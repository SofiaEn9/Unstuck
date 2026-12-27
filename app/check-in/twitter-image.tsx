import { shareImage } from "../share-image";

export const alt = "Unstuck — Workday Check-in";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Workday Check-in", "Find a practical tool for how you feel at work.", "check");
}
