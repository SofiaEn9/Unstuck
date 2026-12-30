import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps, ReactNode } from "react";
import { LiveAnnouncements } from "../../app/live-announcements";
import { ProfileProvider } from "../../app/settings/profile-context";
import { ToolkitProvider } from "../../app/toolkit-context";
import { tools } from "../../app/toolkit-data";

type Profile = NonNullable<ComponentProps<typeof ProfileProvider>["profile"]>;
export const member: Profile = { name: "Ada Lovelace", firstName: "Ada", email: "ada@example.com", subscribed: true, saveProgress: true };

// Shows a component the way the site does, for a visitor or for `profile`.
export function show(children: ReactNode, profile: Profile | null = null) {
  const user = userEvent.setup();
  const wrap = (content: ReactNode, who = profile) => <ProfileProvider profile={who}><ToolkitProvider tools={tools}>{content}<LiveAnnouncements/></ToolkitProvider></ProfileProvider>;
  const view = render(wrap(children));
  return { user, ...view, update: (content: ReactNode, who?: Profile | null) => view.rerender(wrap(content, who)) };
}
export const toolAt = (id: string) => tools.findIndex(tool => tool.id === id);
