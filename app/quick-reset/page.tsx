import type { Metadata } from "next";
import { pageMetadata } from "../seo";
import { GuideLinks } from "../guides/guide-links";
import { guides } from "../guides/guides-content";
import { FocusStudio } from "../focus-studio";
export const metadata: Metadata = pageMetadata({
  title: "2-Minute Work Break Timer",
  description: "Need a quick break at work? Take a two-minute pause with a simple countdown and optional calming sounds, then return to your next task.",
  path: "/quick-reset",
});
export default function Page(){return <FocusStudio resetMode><GuideLinks guides={guides.filter(guide=>guide.action.href==="/quick-reset")}/></FocusStudio>;}
