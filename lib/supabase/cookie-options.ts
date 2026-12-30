// Page scripts never need the login, so keep it out of their reach. A browser
// Supabase client could not read this cookie.
export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
};
