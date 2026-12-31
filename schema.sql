create table groups (code text primary key check (length(code) between 8 and 20), course text not null);
create table tasks (
  id uuid primary key,
  code text not null references groups,
  data jsonb not null,
  created_at timestamptz default now()
);
-- No direct table access: the app can only use the functions below, which need the group code.
alter table groups enable row level security;
alter table tasks enable row level security;

create function get_group(p_code text) returns jsonb
language sql security definer set search_path = public as $$
  select jsonb_build_object('course', g.course, 'tasks', coalesce(
    (select jsonb_agg(t.data || jsonb_build_object('id', t.id) order by t.created_at)
     from tasks t where t.code = g.code), '[]'::jsonb))
  from groups g where g.code = p_code
$$;

create function create_group(p_code text, p_course text) returns void
language sql security definer set search_path = public as $$
  insert into groups values (p_code, p_course) on conflict do nothing
$$;

create function put_task(p_code text, p_id uuid, p_data jsonb) returns void
language sql security definer set search_path = public as $$
  insert into tasks (id, code, data) values (p_id, p_code, p_data)
  on conflict (id) do update set data = excluded.data where tasks.code = excluded.code
$$;

create function delete_task(p_code text, p_id uuid) returns void
language sql security definer set search_path = public as $$
  delete from tasks where id = p_id and code = p_code
$$;
