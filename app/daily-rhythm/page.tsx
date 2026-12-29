import type { Metadata } from "next";
import { absoluteUrl, pageMetadata } from "../seo";
import { canSeeHelper } from "../helper/helper-access";
import { ShareLinks } from "../share-links";
import { DayPlan } from "./day-plan";
export const metadata: Metadata = pageMetadata({
  title: "Daily Work Planner and End-of-Day Checklist",
  description: "Plan your workday around one realistic priority, then wind down with a simple end-of-day checklist. Your progress is saved in your browser.",
  path: "/daily-rhythm",
});
export default async function Page(){return <main className="site-width inner-page">
 <section className="center-hero compact-hero"><h1>Shape your workday.</h1><p>Three small moments to start with purpose, stay on course and switch off at the end.</p></section>
 <DayPlan showHelper={await canSeeHelper()}/>
 <ShareLinks url={absoluteUrl("/daily-rhythm")} title="Daily workday planner" heading="Share this planner"/>
 </main>;}
