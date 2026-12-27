import { shareImage } from "../../share-image";

export const alt = "Unstuck — Newsletter Administration";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Newsletter Administration", "Manage Unstuck newsletter subscriptions.", "admin");
}
