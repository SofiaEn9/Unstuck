import type { Metadata } from "next";
import { pageMetadata } from "../seo";
import Link from "next/link";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "Read how Unstuck handles saved toolkit preferences, check-in selections and newsletter information, and learn about your choices.",
  path: "/privacy-policy",
});

export default function PrivacyPolicy() {
 return <LegalPage title="Privacy Policy" path="/privacy-policy">
  <p className="legal-lead">This notice explains how the Unstuck toolkit handles information when you use the site.</p>
  <section><h2>Information you choose to save</h2>
   <p>Your saved toolkits, phrases, intention and daily checklist selections are stored in your browser’s local storage under the key <code>unstuck-kit</code>. They help restore your kit when you return on the same browser and device.</p>
   <p>Exercise reflections stay in the current page session and are cleared when you leave or reset the exercise.</p>
   <p>Selections in the mood picker and recommendation questions are used to show suggestions during your visit. The app does not save those answers to local storage or send them to a database.</p>
  </section>
  <section><h2>How information is used</h2>
   <p>The app uses your selections to display relevant activities and keep your saved kit available. The current app does not include account registration, advertising trackers or analytics integrations.</p>
  </section>
  <section><h2>Newsletter subscriptions</h2>
   <p>When you subscribe, Unstuck stores your first name, email address and subscription time on the server to maintain the newsletter list. For removal requests, contact the operator of the hosted site.</p>
  </section>
  <section><h2>Hosting</h2>
   <p>When you request a page, the server or hosting provider may process technical information such as your IP address and browser details to deliver and secure the site. Logging and retention depend on the hosting configuration.</p>
  </section>
  <section><h2>Storage and your choices</h2>
   <p>Browser storage remains until you remove it or your browser clears it. You can remove individual saved tools in My Saved Kit or clear this site’s data in your browser settings to remove the saved kit and checklist.</p>
   <p>See <Link href="/cookies">Cookies</Link> for details about browser storage and controls.</p>
  </section>
  <section><h2>Questions about privacy</h2>
   <p>For questions about a hosted deployment, contact the organization or person who operates that deployment.</p>
  </section>
 </LegalPage>;
}
