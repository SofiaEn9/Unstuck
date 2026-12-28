"use client";

import { createContext, useContext, type ReactNode } from "react";

type ProfileDetails = { name?: string; firstName?: string; email?: string; subscribed: boolean | null; saveProgress: boolean };
const ProfileContext = createContext<ProfileDetails | null>(null);

export function ProfileProvider({ profile, children }: { profile: ProfileDetails | null; children: ReactNode }) {
  return <ProfileContext.Provider value={profile}>{children}</ProfileContext.Provider>;
}

export function useProfileDetails() {
  return useContext(ProfileContext);
}
