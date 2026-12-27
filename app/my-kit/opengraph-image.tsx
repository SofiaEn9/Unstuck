import { shareImage } from "../share-image";

export const alt = "Unstuck — My Saved Workday Toolkit";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("My Saved Workday Toolkit", "Return to your saved tools and phrases.", "kit");
}
