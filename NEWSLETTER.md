# Supabase newsletter setup

The newsletter form submits to the Next.js server route, which stores a pending
signup through the Supabase Data API and emails a confirmation link. Duplicate email
addresses leave the original subscription unchanged. The table has Row Level
Security enabled and no access for anonymous or authenticated browser clients.

## Connect your project

1. In your Supabase dashboard, open your project and locate the Project URL and
   a secret API key under Settings > API Keys (create a secret key if needed).
2. Copy `.env.example` to `.env.local` in the project root. Set
   `SUPABASE_URL` to the Project URL and `SUPABASE_SECRET_KEY` to the secret key.
   Keep the key private. Never prefix it with NEXT_PUBLIC_ or commit it.
3. Open SQL Editor in Supabase, paste the contents of
   `supabase/migrations/20261223000100_newsletter.sql`, and run it.
4. Restart `npm run dev`. Submit the newsletter form and check the
   newsletter_subscribers table in Table Editor.

For deployment, set the same two variables in the hosting provider's server
environment. The secret key has elevated project access. Rotate it if exposed.

## Confirmation emails and limits

New signups get an email with a link that works for 24 hours. They join
`newsletter_subscribers`, and get the welcome email, only after confirming.
Before deploying this version:

1. Run `supabase/migrations/20261230180000_newsletter_confirmation_and_rate_limits.sql`.
2. Set `RESEND_API_KEY` in the hosting provider's server environment. Set
   `NEXT_PUBLIC_SITE_URL` too if the site is not on Vercel.

The newsletter and feedback forms stop working if the migration is missing.
Limits are in `app/rate-limit.ts`.

## Existing data

The previous SQLite file remains at `.data/newsletter.sqlite` (or at the path
previously configured with NEWSLETTER_DB_PATH). Existing subscriptions are not
automatically migrated. Back up that file and import its subscribers into the
new table, preserving email, first_name and subscribed_at, before retiring it.

The form stores subscriptions only. Connect a delivery provider and establish
unsubscribe handling before sending campaigns.

## Subscriber administration

Log in with an account whose `roles` in `public.profiles` include `admin`, then
open `/admin/newsletter` or choose Admin in the avatar menu. The API checks the
role on every request, both locally and on the live site.

The admin page uses the same server-side Supabase secret key. Apply the admin
permissions migration in the Supabase SQL Editor if your project already has
the newsletter table. It grants update and delete to `service_role` while
keeping browser roles denied. The page supports listing, adding, editing and
deleting subscribers. Search covers all subscribers by name or email, with
optional subscription-date filters and 50 results per page.
