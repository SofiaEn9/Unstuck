import type { Metadata } from "next";
import { ProfileSettings } from "./profile-settings";

export const metadata: Metadata = { title: "Profile Settings | Unstuck", description: "Manage your Unstuck profile and personal settings for your workday toolkit." };

export default function SettingsPage() {
  return <main className="site-width inner-page">
    <section className="center-hero compact-hero">
      <div className="eyebrow-pill"><span className="lime-dot"/>Personal settings</div>
      <h1>Your profile.</h1>
      <p>Update your personal details.</p>
    </section>
    <div className="narrow-content"><ProfileSettings/></div>
  </main>;
}
