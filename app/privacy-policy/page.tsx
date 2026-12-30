import type { Metadata } from "next";
import { pageMetadata } from "../seo";
import Link from "next/link";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "Read how Unstuck handles saved toolkit preferences, saved progress, AI helper messages, accounts and newsletter information, and learn about your choices.",
  path: "/privacy-policy",
});

export default function PrivacyPolicy() {
 return <LegalPage title="Privacy Policy" path="/privacy-policy">
  <p className="legal-lead">This notice explains how the Unstuck toolkit handles information when you use the site.</p>
  <section><h2>Information kept in your browser</h2>
   <p>Your Daily Rhythm plan, including your priorities and checklist selections, is stored in your browser’s local storage under the key <code>unstuck-kit</code>. If you are not logged in, the toolkits and phrases you save are stored there too. They help restore your saved items when you return on the same browser and device.</p>
   <p>If you choose “Not now” when offered to save your progress, or turn saving off, your browser remembers that choice under the key <code>unstuck-progress-offer</code>.</p>
   <p>Exercise reflections stay in the current page session and are cleared when you leave or reset the exercise. They are not saved to your account.</p>
   <p>Check-in answers are used to show suggestions during your visit. They are not saved unless you are logged in and have turned on saving, and they are not sent to an AI service unless you ask for an AI suggestion. Both are described below.</p>
  </section>
  <section><h2>Your account</h2>
   <p>You can use Unstuck without an account. If you log in with Google, Unstuck receives and stores basic profile information from Google, such as your name, email address and profile picture link. Unstuck also stores the name you choose to display, your account role and when your account was created.</p>
   <p>To ask for your account to be deleted, contact the operator of the hosted site. Deleting your account also deletes your saved items and progress.</p>
  </section>
  <section id="saved-items"><h2>Saved toolkits and phrases</h2>
   <p>When you are logged in, the toolkits and phrases you save are stored in your account with the time you saved them, so you can find them on other devices. Anything you saved in this browser before logging in moves to your account when you log in.</p>
   <p>You can remove saved items at any time on <Link href="/progress#saved">My Progress</Link>. Other users cannot see them.</p>
  </section>
  <section id="saved-progress"><h2>Saved progress</h2>
   <p>Saving your progress is optional and off until you turn it on. While it is on, Unstuck stores the following in your account:</p>
   <ul>
    <li><strong>Check-ins:</strong> your chosen headspace, situation and available time, and the toolkit suggested to you.</li>
    <li><strong>Practice:</strong> the exercises you finish, the times you say you used a toolkit at work, and your answers to “Did this help?”.</li>
    <li><strong>Dates:</strong> the day and time each entry was saved.</li>
   </ul>
   <p>Your headspace can say something personal about how you are feeling, so please turn saving on only if you are comfortable with this being stored.</p>
   <p>Your entries are shown only to you on <Link href="/progress">My Progress</Link>. Other users cannot see them, and they do not appear in the site’s admin pages. People who operate the site’s database could technically access them there.</p>
   <p>On My Progress you can turn saving off, delete single entries or delete all of them. Turning saving off keeps past entries until you delete them. Deleted entries cannot be restored from the app, although database backups, where the operator uses them, may keep a copy for longer.</p>
  </section>
  <section id="ai-helper"><h2>AI helper</h2>
   <p>When the AI helper is available, logged-in users aged 18 and over can use it in two places. Using it is optional, and nothing is sent until you press its button. It uses Gemini, an AI service from Google.</p>
   <ul>
    <li><strong><Link href="/check-in">Check-in</Link>:</strong> suggests a toolkit, a first step and a phrase to try. Unstuck sends Google your chosen feeling, situation and available time, and your note if you write one.</li>
    <li><strong><Link href="/daily-rhythm">Daily Rhythm</Link>:</strong> suggests one priority from your to-do list. Unstuck sends Google the list you write.</li>
   </ul>
   <p>The AI helper is not available in the European Economic Area, the UK or Switzerland. To check this, the site uses the country its hosting provider works out from your IP address. Unstuck does not save this country or send it to Google. If the country cannot be worked out, the AI helper stays off.</p>
   <p>Unstuck does not add your name, email address, saved items or saved progress. If what you write clearly mentions self-harm, Unstuck tries to recognize this and show support information without sending it to Google.</p>
   <p>Unstuck does not save your note, your list or the AI’s wording, and they disappear from the page when you leave. If you have turned on saved progress, your check-in is saved with the toolkit the AI suggested. If you save a suggested priority, it is kept in your browser with your Daily Rhythm plan. Unstuck asks Google not to store what you send for later retrieval, but Google may still keep it for a limited time to check for misuse. Google may also use what you send and the answers to improve its products, and people may review them.</p>
   <p>Please leave out names, confidential work information and anything private about you or other people.</p>
   <p>To apply a daily limit, Unstuck stores the date you last used the helper and how many times you used it that day, counting both places together. This count is deleted with your account.</p>
  </section>
  <section><h2>How information is used</h2>
   <p>The app uses your selections to display relevant activities and keep your saved items available. If you save your progress, it uses your entries to show your history, what helps you and the skills you are building. The app does not include advertising trackers.</p>
  </section>
  <section id="analytics"><h2>Visitor statistics</h2>
   <p>The hosted site may use Umami Cloud to count visits and see which pages are useful. When it does, Umami receives the address and title of each page you open, the page that linked you here, your browser, operating system, device type, screen size and language, and your approximate location (country, region and city).</p>
   <p>Umami does not use cookies. It uses your IP address and browser details to work out your approximate location and to create an identifier that groups your page views, and does not keep the IP address in its analytics records. Umami or its providers may record IP addresses in security or operational logs.</p>
   <p>Unstuck does not send your name, email address, check-in answers, AI helper messages, notes or saved items to Umami. Because page addresses are included, Umami can record that a visitor opened a particular toolkit.</p>
  </section>
  <section id="error-reports"><h2>Error reports</h2>
   <p>The hosted site may use Sentry to find and fix problems. When something goes wrong, Sentry receives a technical description of the error, the page address without anything after a “?”, the pages and requests that led to it, and your browser type and version. Nothing is sent while the site works normally.</p>
   <p>Unstuck does not add your name, email address, check-in answers, AI helper messages, notes, feedback or saved items to these reports, and does not record your screen. Because page addresses are included, a report can show that a visitor opened a particular toolkit.</p>
   <p>Your browser sends reports directly to Sentry, so Sentry receives your IP address to accept the connection. Unstuck asks Sentry not to add it to the report. Sentry uses it to work out your approximate location (country, region and city), which is included in the report.</p>
  </section>
  <section id="videos"><h2>Videos</h2>
   <p>Some toolkits include an optional video hosted by YouTube, a Google service. Unstuck does not contact YouTube to show the video until you press “Play video”.</p>
   <p>When you play a video, your browser connects to YouTube and Google. They receive technical information such as your IP address, browser details and the address of the Unstuck site, and may collect information about how you use the player. Unstuck uses YouTube’s privacy-enhanced player, but YouTube may still store information in your browser. Google’s <a href="https://policies.google.com/privacy">Privacy Policy</a> explains how it handles information.</p>
   <p>Unstuck does not record which videos you play.</p>
  </section>
  <section id="sharing"><h2>Sharing pages</h2>
   <p>Pages include links for sharing on LinkedIn, on WhatsApp or by email. They are ordinary links, so Unstuck does not contact these services until you choose one. The service you choose receives the page’s address, sometimes its title, and technical information such as your IP address and browser details.</p>
   <p>Only the public page is shared. Your check-in answers, notes, saved items and progress are never included. Unstuck does not record what you share.</p>
  </section>
  <section><h2>Newsletter subscriptions</h2>
   <p>When you subscribe, Unstuck stores your first name, email address and subscription time on the server to maintain the newsletter list. You are added only after you confirm through a link sent to your address. Unconfirmed signups expire after 24 hours and are deleted when later signups are processed. If you are logged in with the same email address, you can unsubscribe in <Link href="/settings">Profile Settings</Link>. For other removal requests, contact the operator of the hosted site.</p>
  </section>
  <section id="feedback"><h2>Toolkit feedback</h2>
   <p>You can send feedback from a toolkit page without an account. Unstuck stores the toolkit, the type of feedback, your message, the time you sent it and your email address if you give one. Your name and account are not added, even if you are logged in.</p>
   <p>Feedback is used to improve the toolkits, and your email address only to reply to you. Site admins can read and delete it. To ask for your feedback to be removed, contact the operator of the hosted site.</p>
   <p>Please leave out confidential work information and health details.</p>
  </section>
  <section id="tips"><h2>Tips</h2>
   <p>The hosted site may show a “Buy me a coffee” button. Tipping is optional. The button opens a payment page run by Stripe, which collects the details needed to take your payment, such as your email address and card details.</p>
   <p>Unstuck does not receive your full card number and does not link tips to your account. The operator of the hosted site can see payment details in Stripe, such as your name, email address and the amount.</p>
  </section>
  <section><h2>Service providers</h2>
   <p>Unstuck uses Resend to send newsletter emails, Supabase to handle login and store account, saved item, progress, feedback and newsletter information, and Google to log you in and to provide the <Link href="/privacy-policy#ai-helper">AI helper</Link>. The hosted site may also use Umami for <Link href="/privacy-policy#analytics">visitor statistics</Link>, Sentry for <Link href="/privacy-policy#error-reports">error reports</Link>, Stripe for <Link href="/privacy-policy#tips">tips</Link> and YouTube for <Link href="/privacy-policy#videos">videos</Link>. Their own privacy notices explain how they handle information.</p>
   <p>When you request a page, the server or hosting provider may process technical information such as your IP address and browser details to deliver and secure the site. Logging and retention depend on the hosting configuration.</p>
   <p>To prevent abuse, the newsletter and feedback forms count recent requests using a scrambled version of your IP address and, for the newsletter, your email address. Old counts are deleted when later requests are processed.</p>
  </section>
  <section><h2>Storage and your choices</h2>
   <p>Browser storage remains until you remove it or your browser clears it. You can remove individual saved tools on <Link href="/progress#saved">My Progress</Link> or clear this site’s data in your browser settings to remove what is stored there. This does not delete items or progress saved to your account, which you can remove on My Progress.</p>
   <p>See the <Link href="/cookies">Cookie Policy</Link> for details about browser storage and controls.</p>
  </section>
  <section><h2>Questions about privacy</h2>
   <p>For questions about a hosted deployment, contact the organization or person who operates that deployment.</p>
  </section>
 </LegalPage>;
}
