import { shareImage } from "../share-image";

export const alt = "Unstuck — Thank You";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Thank You", "Thank you for supporting Unstuck.", "wellbeing");
}
