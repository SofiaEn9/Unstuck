import type { Metadata } from "next";
import { pageMetadata } from "../seo";
import Link from "next/link";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Use",
  description: "Read the terms for using Unstuck’s workday tools, including guidance on educational activities and saved information.",
  path: "/terms",
});

export default function Terms(){
 return <LegalPage title="Terms" path="/terms">
  <p className="legal-lead">These terms describe the intended use of Unstuck and its workday tools.</p>
  <section><h2>Using Unstuck</h2>
   <p>Unstuck provides general information, reflection prompts and practical activities for workplace situations. Use the site lawfully and respect other people’s rights.</p>
  </section>
  <section><h2>Health and wellbeing</h2>
   <p>These materials are for general educational purposes. They do not provide medical or psychological advice, diagnosis or treatment. Seek advice from a qualified professional for personal health concerns. Contact local emergency services if you are in immediate danger.</p>
  </section>
  <section><h2>Your saved information</h2>
   <p>Your Daily Rhythm plan is kept in your browser, along with saved tools and phrases if you are not logged in. When you log in, saved tools and phrases are stored in your account. If you also turn on saving your progress, your check-ins and practice are stored there too. You can delete them on <Link href="/progress">My Progress</Link>. You can also remove saved items or clear site data through your browser settings. See the <Link href="/privacy-policy">Privacy Policy</Link> for details.</p>
  </section>
  <section id="tips"><h2>Tips</h2>
   <p>Unstuck is free to use. Where the “Buy me a coffee” button is shown, you can choose to leave a one-time tip to support the site. Tips are optional, do not unlock extra features and are not charitable donations.</p>
   <p>Payments are handled by Stripe under its own terms. If you tipped by mistake or the amount is wrong, contact the operator of the hosted site for help. See <Link href="/privacy-policy#tips">Tips</Link> in the Privacy Policy for how payment details are handled.</p>
  </section>
  <section><h2>Availability</h2>
   <p>Features and content may change as the site develops. Evaluate whether an activity is suitable for your circumstances and stop if it feels uncomfortable.</p>
  </section>
 </LegalPage>;
}
