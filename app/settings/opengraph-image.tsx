import { shareImage } from "../share-image";

export const alt = "Unstuck — Profile Settings";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage("Profile Settings", "Manage your personal Unstuck settings.", "profile");
}
