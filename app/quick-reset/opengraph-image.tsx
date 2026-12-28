import { shareImage } from "../share-image";

export const alt = "Unstuck — 2-Minute Work Break";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("2-Minute Work Break", "Pause, regroup and return to your next task.", "reset");
}
