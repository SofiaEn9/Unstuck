-- Suggestions sent from toolkit pages. Only the server can read or write them.
create table public.toolkit_feedback (
  id uuid primary key default gen_random_uuid(),
  -- No foreign key, and the title is copied, so feedback outlives a deleted toolkit.
  toolkit_id text not null check (char_length(toolkit_id) between 1 and 200),
  toolkit_title text not null check (char_length(toolkit_title) between 1 and 300),
  kind text not null check (kind in ('idea', 'problem', 'liked')),
  message text not null check (char_length(message) between 1 and 2000),
  email text check (char_length(email) <= 254),
  status text not null default 'new' check (status in ('new', 'reviewed')),
  created_at timestamptz not null default now()
);

create index toolkit_feedback_created_at_idx on public.toolkit_feedback (created_at desc);

alter table public.toolkit_feedback enable row level security;
revoke all on table public.toolkit_feedback from public, anon, authenticated, service_role;
grant select, insert, update, delete on table public.toolkit_feedback to service_role;
