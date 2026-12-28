alter table public.profiles add column display_name text;
update public.profiles set display_name = concat_ws(' ', nullif(trim(first_name), ''), nullif(trim(last_name), ''));
alter table public.profiles alter column display_name set not null;
alter table public.profiles drop column first_name, drop column last_name;
