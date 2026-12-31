create function is_boss(p_code text) returns boolean language sql security definer set search_path = public as $$
  select coalesce((select owner = auth.uid() or auth.uid() = any(subs) from groups where code = p_code), false) $$;

-- Sub-leaders can change any task, like the leader.
do $do$ begin
  execute replace(pg_get_functiondef('put_task(text,uuid,jsonb)'::regprocedure),
    'old->>''type'' = ''task'' and not is_owner(p_code)', 'old->>''type'' = ''task'' and not is_boss(p_code)');
end $do$;

-- Only the leader, a sub-leader or the assigned member can delete a task.
create or replace function delete_task(p_code text, p_id uuid) returns void language sql security definer set search_path = public as $$
  delete from tasks t where t.id = p_id and t.code = p_code and is_member(p_code)
    and t.data->>'type' <> 'info'
    and (t.data->>'type' <> 'member' or t.data->>'uid' = auth.uid()::text)
    and (t.data->>'type' <> 'task' or is_boss(p_code) or exists (
      select 1 from tasks m where m.code = p_code and m.data->>'type' = 'member' and m.data->>'uid' = auth.uid()::text
        and lower(m.data->>'name') = lower(t.data->>'owner'))) $$;

-- Sub-leaders can remove ordinary members, not the leader or other sub-leaders.
create or replace function remove_member(p_code text, p_uid uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_boss(p_code) or p_uid = auth.uid()
     or exists (select 1 from groups where code = p_code and (owner = p_uid or (p_uid = any(subs) and not is_owner(p_code)))) then
    raise exception 'Not allowed';
  end if;
  insert into banned values (p_code, p_uid) on conflict do nothing;
  delete from memberships where code = p_code and user_id = p_uid;
  delete from tasks where code = p_code and data->>'type' = 'member' and data->>'uid' = p_uid::text;
  update groups set subs = array_remove(subs, p_uid) where code = p_code;
end $$;

revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
