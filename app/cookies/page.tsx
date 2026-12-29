import type { Metadata } from "next";
import { pageMetadata } from "../seo";
import Link from "next/link";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = pageMetadata({
  title: "Cookie Policy",
  description: "Learn how Unstuck uses login cookies and browser storage, and how to manage your site data.",
  path: "/cookies",
});

export default function Cookies() {
 return <LegalPage title="Cookie Policy" path="/cookies">
  <p className="legal-lead">Unstuck uses browser storage to remember your saved toolkit and checklist, and cookies to keep you logged in.</p>
  <section><h2>Cookies and local storage</h2>
   <p>Cookies are small pieces of data a browser can send to a website with requests. The Unstuck application does not set its own advertising or analytics cookies. Visitor statistics from Umami, where used, work without cookies. See <Link href="/privacy-policy#analytics">Visitor statistics</Link> in the Privacy Policy.</p>
   <p>If you log in, Unstuck sets cookies that complete your Google login and keep you logged in. Their names start with <code>sb-</code>. They are needed for your account to work, and logging out ends your session.</p>
   <p>For your daily selections, and for saved tools when you are not logged in, the app uses local storage. This stays in your browser and is not automatically sent with page requests.</p>
  </section>
  <section><h2>What is stored</h2>
   <p>The <code>unstuck-kit</code> entry contains your Daily Rhythm plan (its date, your priority and whether it is done, your note for next time, and checked checklist items) and, if you are not logged in, identifiers of saved tools and phrases. Saved tools and phrases move to your account when you log in. The entry persists until removed or cleared by your browser.</p>
   <p>The <code>unstuck-progress-offer</code> entry remembers that you chose “Not now” or turned off saving your progress, so Unstuck does not keep asking. It is removed if you turn saving on.</p>
   <p>Progress you choose to save is stored in your account, not in your browser. See <Link href="/privacy-policy#saved-progress">Saved progress</Link> in the Privacy Policy.</p>
  </section>
  <section><h2>Managing site data</h2>
   <p>You can remove saved tools on <Link href="/progress#saved">My Progress</Link>. To clear all saved selections, use your browser’s site settings to clear data for the Unstuck site. Clearing site data also logs you out and may remove other data associated with the site. It does not delete items or progress saved to your account, which you can remove on <Link href="/progress">My Progress</Link>.</p>
  </section>
  <section><h2>Other services</h2>
   <p>Some toolkits include an optional YouTube video. If you press “Play video”, YouTube may store cookies or similar data in your browser. The video player is not loaded before then. See <Link href="/privacy-policy#videos">Videos</Link> in the Privacy Policy.</p>
   <p>Hosting providers may use their own technologies. Check the relevant provider’s notices for details.</p>
   <p>For more information, read the <Link href="/privacy-policy">Privacy Policy</Link>.</p>
  </section>
 </LegalPage>;
}
