# Supabase newsletter setup

The newsletter form submits to the Next.js server route, which writes to
`public.newsletter_subscribers` through the Supabase Data API. Duplicate email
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

## Existing data

The previous SQLite file remains at `.data/newsletter.sqlite` (or at the path
previously configured with NEWSLETTER_DB_PATH). Existing subscriptions are not
automatically migrated. Back up that file and import its subscribers into the
new table, preserving email, first_name and subscribed_at, before retiring it.

The form stores subscriptions only. Connect a delivery provider and establish
unsubscribe handling before sending campaigns.

## Subscriber administration

Open `/admin/newsletter` on localhost with `npm run dev`, or use the Newsletter
admin link in the footer. No password is required during local development.
The development script binds to `127.0.0.1`. Keep the server local and avoid
exposing it through a tunnel or proxy. Subscriber API access is disabled in
production until authentication and authorization are implemented.

The admin page uses the same server-side Supabase secret key. Apply the admin
permissions migration in the Supabase SQL Editor if your project already has
the newsletter table. It grants update and delete to `service_role` while
keeping browser roles denied. The page supports listing, adding, editing and
deleting subscribers. Search covers all subscribers by name or email, with
optional subscription-date filters and 50 results per page.
