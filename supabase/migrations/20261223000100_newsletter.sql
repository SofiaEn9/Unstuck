-- Newsletter submissions are accepted only through the server Route Handler.
create table if not exists public.newsletter_subscribers (
  email text primary key,
  first_name text not null check (char_length(first_name) between 1 and 80),
  subscribed_at timestamptz not null default now(),
  check (char_length(email) <= 254 and email = lower(trim(email)))
);

alter table public.newsletter_subscribers enable row level security;
revoke all on table public.newsletter_subscribers from public, anon, authenticated;
grant select, insert on table public.newsletter_subscribers to service_role;
