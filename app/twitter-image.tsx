import { shareImage } from "./share-image";

export const alt = "Unstuck — Find your next step";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Find your next step", "Practical tools for focus, communication and wellbeing.", "home");
}
