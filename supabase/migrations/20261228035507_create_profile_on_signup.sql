-- 1. Only these roles are valid, and every profile has at least one.
alter table public.profiles
  add constraint profiles_roles_check
    check (cardinality(roles) > 0 and roles <@ array['member', 'admin']::text[]),
  add constraint profiles_display_name_check
    check (char_length(trim(display_name)) between 1 and 100);

-- 2. Signed-in users can read their own profile and change only their name.
alter table public.profiles enable row level security;
revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name) on table public.profiles to authenticated;

create policy "Users can read their own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Users can update their own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- 3. Create a profile on first login. The role is always the column default
--    ('member') and is never read from user-supplied metadata.
create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.email is null then return new; end if;
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    left(coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      nullif(trim(split_part(new.email, '@', 1)), ''),
      'Member'
    ), 100)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
