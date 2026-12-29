import { shareImage } from "../../share-image";
import { findGuide } from "../guides-content";

export const alt = "Unstuck workday guide";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const guide = findGuide((await params).slug);
  return shareImage(
    guide?.title ?? "Workday Guides",
    guide?.summary ?? "Clear answers to common work problems.",
    guide?.art ?? "document",
    "Workday guide",
  );
}
