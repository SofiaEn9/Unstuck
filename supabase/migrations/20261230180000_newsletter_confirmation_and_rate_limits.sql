-- Request counters for public forms. Keys are keyed hashes, never plain IP or email addresses.
create table public.rate_limits (
  key text primary key check (char_length(key) between 1 and 200),
  requests integer not null check (requests > 0),
  expires_at timestamptz not null
);
create index rate_limits_expires_at_idx on public.rate_limits (expires_at);
alter table public.rate_limits enable row level security;
revoke all on table public.rate_limits from public, anon, authenticated, service_role;

-- Counts one request. Returns false once the limit for the current window is reached.
create function public.use_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.rate_limits where expires_at <= now() and key <> p_key;
  insert into public.rate_limits as counter (key, requests, expires_at)
  values (p_key, 1, now() + make_interval(secs => p_window_seconds))
  on conflict (key) do update
    set requests = case when counter.expires_at <= now() then 1 else counter.requests + 1 end,
        expires_at = case when counter.expires_at <= now() then excluded.expires_at else counter.expires_at end
    where counter.expires_at <= now() or counter.requests < p_limit;
  return found;
end;
$$;
revoke all on function public.use_rate_limit(text, integer, integer) from public, anon, authenticated, service_role;
grant execute on function public.use_rate_limit(text, integer, integer) to service_role;

-- Signups waiting for the owner of the address to confirm. Only a hash of each link's token is kept.
create table public.newsletter_confirmations (
  token_hash text primary key check (char_length(token_hash) = 64),
  email text not null check (char_length(email) <= 254 and email = lower(trim(email))),
  first_name text not null check (char_length(first_name) between 1 and 80),
  expires_at timestamptz not null default now() + interval '24 hours'
);
create index newsletter_confirmations_email_idx on public.newsletter_confirmations (email);
create index newsletter_confirmations_expires_at_idx on public.newsletter_confirmations (expires_at);
alter table public.newsletter_confirmations enable row level security;
revoke all on table public.newsletter_confirmations from public, anon, authenticated, service_role;

-- Returns false when the address is already subscribed, so no email is needed.
create function public.request_newsletter_confirmation(p_email text, p_first_name text, p_token_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.newsletter_confirmations where expires_at <= now();
  if exists (select 1 from public.newsletter_subscribers where email = p_email) then
    return false;
  end if;
  insert into public.newsletter_confirmations (token_hash, email, first_name)
  values (p_token_hash, p_email, p_first_name);
  return true;
end;
$$;
revoke all on function public.request_newsletter_confirmation(text, text, text) from public, anon, authenticated, service_role;
grant execute on function public.request_newsletter_confirmation(text, text, text) to service_role;

-- Subscribes the address behind a valid link. The existing insert trigger then sends the welcome email.
create function public.confirm_newsletter(p_token_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_first_name text;
begin
  delete from public.newsletter_confirmations
    where token_hash = p_token_hash and expires_at > now()
    returning email, first_name into v_email, v_first_name;
  if v_email is null then return false; end if;
  delete from public.newsletter_confirmations where email = v_email;
  insert into public.newsletter_subscribers (email, first_name)
  values (v_email, v_first_name)
  on conflict (email) do nothing;
  return true;
end;
$$;
revoke all on function public.confirm_newsletter(text) from public, anon, authenticated, service_role;
grant execute on function public.confirm_newsletter(text) to service_role;
