-- Daily message limit for the Check-in helper. Only a count is kept, never what was written.
create table public.helper_usage (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  used_on date not null,
  messages integer not null check (messages > 0)
);

-- Nobody reaches the table directly, so users cannot reset their own count.
alter table public.helper_usage enable row level security;
revoke all on table public.helper_usage from public, anon, authenticated, service_role;

-- Counts one message for the signed-in user. Returns false once today's limit is reached.
create function public.use_helper_message()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  daily_limit constant integer := 20;
  today constant date := (now() at time zone 'UTC')::date;
begin
  if (select auth.uid()) is null then
    return false;
  end if;
  insert into public.helper_usage as usage (user_id, used_on, messages)
  values ((select auth.uid()), today, 1)
  on conflict (user_id) do update
    set messages = case when usage.used_on = today then usage.messages + 1 else 1 end,
        used_on = today
    where usage.used_on <> today or usage.messages < daily_limit;
  return found;
end;
$$;
revoke all on function public.use_helper_message() from public, anon, authenticated, service_role;
grant execute on function public.use_helper_message() to authenticated;
