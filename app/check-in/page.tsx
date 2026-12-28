import type { Metadata } from "next";
import { pageMetadata } from "../seo";
import { CheckInScreen } from "./screen";
export const metadata: Metadata = pageMetadata({
  title: "Workday Check-In: Find the Right Tool for How You Feel",
  description: "Feeling stressed, scattered or stuck at work? Take a quick check-in and get a practical tool matched to your energy and situation.",
  path: "/check-in",
});
export default function Page(){return <CheckInScreen/>;}
