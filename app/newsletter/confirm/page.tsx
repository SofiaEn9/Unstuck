import { pageMetadata } from "../../seo";
import { ConfirmForm } from "./confirm-form";

export const metadata = pageMetadata({
 title: "Confirm Subscription", description: "Confirm your Unstuck newsletter subscription.",
 path: "/newsletter/confirm", index: false,
});

// Opening the page changes nothing, because email scanners open links on their own.
export default async function ConfirmNewsletter({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
 const { token } = await searchParams;
 return <main className="site-width inner-page">
  <section className="center-hero compact-hero">
   <h1>Confirm your subscription.</h1>
   <p>Get practical workday tips and new toolkit updates by email.</p>
   <ConfirmForm token={typeof token === "string" ? token : ""}/>
  </section>
 </main>;
}
