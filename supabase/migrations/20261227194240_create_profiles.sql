create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  first_name text not null,
  last_name text not null,
  roles text[] not null default array['member']::text[],
  newsletter_subscribed boolean not null default false,
  created_at timestamptz not null default now()
);
