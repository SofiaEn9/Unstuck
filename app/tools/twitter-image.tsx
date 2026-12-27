import { shareImage } from "../share-image";

export const alt = "Unstuck — Workday Tools and Exercises";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Workday Tools and Exercises", "Explore practical tips, scripts and guided activities.", "tools");
}
