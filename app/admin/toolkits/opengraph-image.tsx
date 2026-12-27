import { shareImage } from "../../share-image";

export const alt = "Unstuck — Toolkit Administration";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Toolkit Administration", "Manage Unstuck workday toolkit content.", "admin");
}
