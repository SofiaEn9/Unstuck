import { shareImage } from "../share-image";

export const alt = "Unstuck — My Progress";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("My Progress", "See what helps you and the skills you are building.", "profile");
}
