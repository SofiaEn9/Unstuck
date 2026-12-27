import { shareImage } from "../share-image";

export const alt = "Unstuck — Daily Workday Planner";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Daily Workday Planner", "Set an intention and plan your next step.", "rhythm");
}
