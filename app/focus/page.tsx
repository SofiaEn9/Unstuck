import type { Metadata } from "next";
import { absoluteUrl, pageMetadata } from "../seo";
import { GuideLinks } from "../guides/guide-links";
import { guides } from "../guides/guides-content";
import { ShareLinks } from "../share-links";
import { FocusStudio } from "../focus-studio";
export const metadata: Metadata = pageMetadata({
  title: "Focus Timer with Ambient Sounds",
  description: "Settle into deep work with a simple online focus timer. Choose 15, 25 or 45 minutes and add soft rain, wind or other gentle background sounds.",
  path: "/focus",
});
export default function Page(){return <FocusStudio><GuideLinks guides={guides.filter(guide=>guide.action.href==="/focus")}/><ShareLinks url={absoluteUrl("/focus")} title="Focus timer with ambient sounds" heading="Share this timer"/></FocusStudio>;}
