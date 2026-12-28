import { shareImage } from "../../share-image";
import { getToolkitContent } from "../../toolkit-content";

export const alt = "Unstuck workday toolkit and guided exercise";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { tools } = await getToolkitContent();
  const tool = tools.find((item) => item.slug === slug);
  const art = tool?.category === "Communication" ? "communication" : tool?.category === "Planning & delivery" ? "planning" : "wellbeing";
  return shareImage(
    tool?.title ?? "Workday Toolkit",
    tool?.description ?? "Explore practical workday tools with Unstuck.",
    art,
    tool ? `${tool.minutes}-minute guided exercise` : undefined,
  );
}
