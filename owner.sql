-- Run AFTER schema.sql and auth.sql.
alter table groups add column owner uuid;
update groups g set owner = (select (data->>'uid')::uuid from tasks t where t.code = g.code and data->>'type' = 'member' and data ? 'uid' order by created_at limit 1);
create table banned (code text references groups on delete cascade, user_id uuid, primary key (code, user_id));
alter table banned enable row level security;

create function is_owner(p_code text) returns boolean language sql security definer set search_path = public as $$
  select coalesce((select owner = auth.uid() from groups where code = p_code), false) $$;
create function group_owner(p_code text) returns jsonb language sql security definer set search_path = public as $$
  select jsonb_build_object('owner', owner) from groups where code = p_code and is_member(p_code) $$;

create or replace function create_group(p_code text, p_course text) returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  insert into groups (code, course, owner) values (p_code, p_course, auth.uid()) on conflict do nothing;
  if found then insert into memberships values (p_code, auth.uid()); end if;
end $$;

create or replace function join_group(p_code text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not exists (select 1 from groups where code = p_code)
     or exists (select 1 from banned where code = p_code and user_id = auth.uid()) then return false; end if;
  insert into memberships values (p_code, auth.uid()) on conflict do nothing;
  return true;
end $$;

create or replace function put_task(p_code text, p_id uuid, p_data jsonb) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_member(p_code) then raise exception 'Not a member of this group'; end if;
  if (p_data->>'type' = 'info' or exists (select 1 from tasks where id = p_id and data->>'type' = 'info')) and not is_owner(p_code) then
    raise exception 'Only the owner can change the group';
  end if;
  if exists (select 1 from tasks where id = p_id and data->>'type' = 'member' and data->>'uid' <> auth.uid()::text) then
    raise exception 'You cannot change another member';
  end if;
  if p_data->>'type' = 'member' then
    if exists (select 1 from tasks where code = p_code and data->>'type' = 'member' and data->>'uid' <> auth.uid()::text
               and lower(data->>'name') = lower(p_data->>'name')) then raise exception 'That name is already taken'; end if;
    p_data := p_data || jsonb_build_object('uid', auth.uid());
  end if;
  insert into tasks (id, code, data) values (p_id, p_code, p_data)
  on conflict (id) do update set data = excluded.data where tasks.code = excluded.code;
end $$;

create or replace function delete_task(p_code text, p_id uuid) returns void language sql security definer set search_path = public as $$
  delete from tasks where id = p_id and code = p_code and is_member(p_code)
    and data->>'type' <> 'info' and (data->>'type' <> 'member' or data->>'uid' = auth.uid()::text) $$;

create function remove_member(p_code text, p_uid uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_owner(p_code) or p_uid = auth.uid() then raise exception 'Not allowed'; end if;
  insert into banned values (p_code, p_uid) on conflict do nothing;
  delete from memberships where code = p_code and user_id = p_uid;
  delete from tasks where code = p_code and data->>'type' = 'member' and data->>'uid' = p_uid::text;
end $$;

create function leave_group(p_code text) returns void language plpgsql security definer set search_path = public as $$
declare was_owner boolean := is_owner(p_code);
begin
  if not is_member(p_code) then return; end if;
  delete from memberships where code = p_code and user_id = auth.uid();
  delete from tasks where code = p_code and data->>'type' = 'member' and data->>'uid' = auth.uid()::text;
  if not exists (select 1 from memberships where code = p_code) then
    delete from tasks where code = p_code;
    delete from groups where code = p_code;
  elsif was_owner then
    update groups set owner = (select user_id from memberships where code = p_code limit 1) where code = p_code;
  end if;
end $$;

create function change_course(p_code text, p_course text) returns void language sql security definer set search_path = public as $$
  update groups set course = p_course where code = p_code and is_owner(p_code) $$;

create function new_code(p_code text, p_new text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_owner(p_code) or length(p_new) < 8 then raise exception 'Not allowed'; end if;
  insert into groups (code, course, owner) select p_new, course, owner from groups where code = p_code;
  update tasks set code = p_new where code = p_code;
  update memberships set code = p_new where code = p_code;
  update banned set code = p_new where code = p_code;
  delete from groups where code = p_code;
end $$;

revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
