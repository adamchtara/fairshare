alter table groups add column subs uuid[] not null default '{}';

create or replace function group_owner(p_code text) returns jsonb language sql security definer set search_path = public as $$
  select jsonb_build_object('owner', owner, 'subs', subs) from groups where code = p_code and is_member(p_code) $$;

create function set_sub(p_code text, p_uid uuid, p_on boolean) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_owner(p_code) then raise exception 'Only the leader can do that'; end if;
  update groups set subs = case when p_on then array_append(array_remove(subs, p_uid), p_uid) else array_remove(subs, p_uid) end where code = p_code;
end $$;

create or replace function new_code(p_code text, p_new text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_owner(p_code) or length(p_new) < 8 then raise exception 'Not allowed'; end if;
  insert into groups (code, course, owner, subs) select p_new, course, owner, subs from groups where code = p_code;
  update tasks set code = p_new where code = p_code;
  update memberships set code = p_new where code = p_code;
  update banned set code = p_new where code = p_code;
  delete from groups where code = p_code;
end $$;

create or replace function put_task(p_code text, p_id uuid, p_data jsonb) returns void language plpgsql security definer set search_path = public as $$
declare old jsonb;
begin
  if not is_member(p_code) then raise exception 'Not a member of this group'; end if;
  select data into old from tasks where id = p_id and code = p_code;
  if (p_data->>'type' = 'info' or old->>'type' = 'info') and not is_owner(p_code) then raise exception 'Only the leader can change the group'; end if;
  if old->>'type' = 'member' and old->>'uid' <> auth.uid()::text then raise exception 'You cannot change another member'; end if;
  if old->>'type' = 'task' and not is_owner(p_code)
     and (p_data->>'type' is distinct from 'task' or p_data->>'status' is distinct from old->>'status' or p_data->>'owner' is distinct from old->>'owner')
     and not exists (select 1 from tasks where code = p_code and data->>'type' = 'member' and data->>'uid' = auth.uid()::text
                     and lower(data->>'name') = lower(old->>'owner')) then
    raise exception 'Only the leader or the assigned member can change this task';
  end if;
  if p_data->>'type' = 'member' then
    if exists (select 1 from tasks where code = p_code and data->>'type' = 'member' and data->>'uid' <> auth.uid()::text
               and lower(data->>'name') = lower(p_data->>'name')) then raise exception 'That name is already taken'; end if;
    p_data := p_data || jsonb_build_object('uid', auth.uid());
  end if;
  insert into tasks (id, code, data) values (p_id, p_code, p_data)
  on conflict (id) do update set data = excluded.data where tasks.code = excluded.code;
end $$;

revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
