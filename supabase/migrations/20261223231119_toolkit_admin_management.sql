-- Toolkit identity stays stable when titles and URLs change.
alter table public.toolkits add column if not exists icon_key text not null default 'compass';
alter table public.toolkits add column if not exists category text not null default 'Communication';
update public.toolkits set icon_key = id where id in ('feedback','meeting','reset','stress','conversation','boundary','priority','help','confidence','recovery');
update public.toolkits set category = 'Planning & delivery' where id in ('meeting','priority','recovery');
update public.toolkits set category = 'Focus & wellbeing' where id in ('reset','stress');
alter table public.toolkits add constraint toolkits_icon_key_check check (icon_key in ('feedback','meeting','reset','stress','conversation','boundary','priority','help','confidence','recovery','compass'));
alter table public.toolkits add constraint toolkits_category_check check (category in ('Communication','Planning & delivery','Focus & wellbeing'));

grant select, insert, update, delete on public.toolkits, public.toolkit_steps, public.toolkit_tips, public.practice_examples to service_role;

-- Save the toolkit and its ordered content in one transaction.
create or replace function public.manage_toolkit(p_action text, p_id text, p_tool jsonb)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  v_id text;
  v_order integer;
begin
  perform pg_catalog.pg_advisory_xact_lock(718032419);
  if p_action = 'delete' then
    delete from public.toolkits where id = p_id returning id into v_id;
    if v_id is null then raise exception 'Toolkit not found' using errcode = 'P0002'; end if;
    return v_id;
  end if;
  if p_action not in ('create', 'update') or p_tool is null
    or pg_catalog.jsonb_typeof(p_tool->'steps') is distinct from 'array'
    or pg_catalog.jsonb_typeof(p_tool->'tips') is distinct from 'array'
    or pg_catalog.jsonb_typeof(p_tool->'example') is distinct from 'object' then
    raise exception 'Invalid toolkit' using errcode = '22023';
  end if;
  if pg_catalog.jsonb_array_length(p_tool->'steps') = 0 or pg_catalog.jsonb_array_length(p_tool->'tips') = 0 then
    raise exception 'Steps and tips are required' using errcode = '22023';
  end if;
  if p_action = 'create' then
    v_id := pg_catalog.gen_random_uuid()::text;
    select coalesce(max(sort_order), -1) + 1 into v_order from public.toolkits;
    insert into public.toolkits (id, slug, title, description, activity, minutes, overview, scenario, script, takeaway, sort_order, icon_key, category)
    values (v_id, p_tool->>'slug', p_tool->>'title', p_tool->>'description', p_tool->>'activity', (p_tool->>'minutes')::integer,
      p_tool->>'overview', p_tool->>'scenario', p_tool->>'script', p_tool->>'takeaway', v_order, p_tool->>'icon', p_tool->>'category');
  else
    update public.toolkits set slug = p_tool->>'slug', title = p_tool->>'title', description = p_tool->>'description',
      activity = p_tool->>'activity', minutes = (p_tool->>'minutes')::integer, overview = p_tool->>'overview',
      scenario = p_tool->>'scenario', script = p_tool->>'script', takeaway = p_tool->>'takeaway',
      icon_key = p_tool->>'icon', category = p_tool->>'category'
      where id = p_id returning id into v_id;
    if v_id is null then raise exception 'Toolkit not found' using errcode = 'P0002'; end if;
    delete from public.toolkit_steps where toolkit_id = v_id;
    delete from public.toolkit_tips where toolkit_id = v_id;
    delete from public.practice_examples where toolkit_id = v_id;
  end if;
  insert into public.toolkit_steps (toolkit_id, position, text)
    select v_id, ordinality::integer - 1, value from pg_catalog.jsonb_array_elements_text(p_tool->'steps') with ordinality;
  insert into public.toolkit_tips (toolkit_id, position, title, text)
    select v_id, ordinality::integer - 1, value->>'title', value->>'text' from pg_catalog.jsonb_array_elements(p_tool->'tips') with ordinality;
  insert into public.practice_examples (toolkit_id, before_text, alternative, reflection)
    values (v_id, p_tool->'example'->>'before', p_tool->'example'->>'alternative', p_tool->'example'->>'reflection');
  return v_id;
end;
$$;
revoke all on function public.manage_toolkit(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.manage_toolkit(text, text, jsonb) to service_role;
