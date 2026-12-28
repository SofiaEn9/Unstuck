import { shareImage } from "../../share-image";

export const alt = "Unstuck — User Administration";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("User Administration", "View Unstuck user accounts.", "admin");
}
