import { shareImage } from "../share-image";

export const alt = "Unstuck — Focus Timer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Focus Timer", "Settle into deep work with a simple countdown and ambient sounds.", "focus");
}
