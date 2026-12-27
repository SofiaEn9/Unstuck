import { shareImage } from "../share-image";

export const alt = "Unstuck — Quick Workday Reset";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Quick Workday Reset", "Pause, regroup and return to your next task.", "reset");
}
