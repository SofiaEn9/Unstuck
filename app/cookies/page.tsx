import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "../legal-page";

export const metadata:Metadata={title:"Cookies | Unstuck",description:"Learn about cookies and local browser storage used by Unstuck."};

export default function Cookies() {
 return <LegalPage title="Cookies">
  <p className="legal-lead">Unstuck uses browser storage to remember your saved toolkit and checklist.</p>
  <section><h2>Cookies and local storage</h2>
   <p>Cookies are small pieces of data a browser can send to a website with requests. The Unstuck application does not set its own advertising or analytics cookies.</p>
   <p>For the saved kit, the app uses local storage. This stays in your browser and is not automatically sent with page requests.</p>
  </section>
  <section><h2>What is stored</h2>
   <p>The <code>unstuck-kit</code> entry contains the identifiers of your saved tools and the items you have checked in the daily closing checklist. It persists until removed or cleared by your browser.</p>
  </section>
  <section><h2>Managing site data</h2>
   <p>You can remove saved tools from My Saved Kit. To clear all saved selections, use your browser’s site settings to clear data for the Unstuck site. Clearing site data may also remove other data associated with the site.</p>
  </section>
  <section><h2>Other services</h2>
   <p>Hosting providers may use their own technologies. External learning resources have their own cookie practices when you visit them. Check the relevant provider’s notices for details.</p>
   <p>For more information, read the <Link href="/privacy-policy">Privacy Policy</Link>.</p>
  </section>
 </LegalPage>;
}
