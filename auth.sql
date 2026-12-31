create table memberships (code text references groups on delete cascade, user_id uuid references auth.users on delete cascade, primary key (code, user_id));
alter table memberships enable row level security;

create function is_member(p_code text) returns boolean language sql security definer set search_path = public as $$
  select exists (select 1 from memberships where code = p_code and user_id = auth.uid()) $$;

create function join_group(p_code text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not exists (select 1 from groups where code = p_code) then return false; end if;
  insert into memberships values (p_code, auth.uid()) on conflict do nothing;
  return true;
end $$;

create or replace function create_group(p_code text, p_course text) returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  insert into groups values (p_code, p_course) on conflict do nothing;
  if found then insert into memberships values (p_code, auth.uid()); end if;
end $$;

create or replace function get_group(p_code text) returns jsonb language sql security definer set search_path = public as $$
  select jsonb_build_object('course', g.course, 'tasks', coalesce(
    (select jsonb_agg(t.data || jsonb_build_object('id', t.id) order by t.created_at) from tasks t where t.code = g.code), '[]'::jsonb))
  from groups g where g.code = p_code and is_member(p_code) $$;

create or replace function put_task(p_code text, p_id uuid, p_data jsonb) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_member(p_code) then raise exception 'Not a member of this group'; end if;
  if p_data->>'type' = 'member' then
    -- You can only write your own member card, and can't take someone else's name.
    if exists (select 1 from tasks where code = p_code and data->>'type' = 'member' and data->>'uid' <> auth.uid()::text
               and (id = p_id or lower(data->>'name') = lower(p_data->>'name'))) then
      raise exception 'That name is already taken';
    end if;
    p_data := p_data || jsonb_build_object('uid', auth.uid());
  end if;
  insert into tasks (id, code, data) values (p_id, p_code, p_data)
  on conflict (id) do update set data = excluded.data where tasks.code = excluded.code;
end $$;

create or replace function delete_task(p_code text, p_id uuid) returns void language sql security definer set search_path = public as $$
  delete from tasks where id = p_id and code = p_code and is_member(p_code)
    and (data->>'type' <> 'member' or data->>'uid' = auth.uid()::text) $$;

create function my_groups() returns jsonb language sql security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('code', m.code, 'name',
    (select data->>'name' from tasks t where t.code = m.code and data->>'uid' = auth.uid()::text limit 1))), '[]'::jsonb)
  from memberships m where m.user_id = auth.uid() $$;

revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
