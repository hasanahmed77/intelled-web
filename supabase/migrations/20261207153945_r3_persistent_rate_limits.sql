-- R-3: rate limits shared by every server instance (replaces the in-memory map).
-- Fixed windows: the first hit opens a window of p_window_ms; hits inside it are
-- counted; once it has passed, the next hit opens a new window.

create table public.rate_limits (
  key      text primary key,
  count    integer     not null,
  reset_at timestamptz not null
);

comment on table public.rate_limits is 'Rate-limit counters (R-3). Written only by hit_rate_limit().';

-- no policies: students and visitors can't read or write it
alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from public, anon, authenticated;

-- Counts one hit and says whether it is allowed (count within the limit).
create or replace function public.hit_rate_limit(p_key text, p_limit integer, p_window_ms integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if p_limit < 1 or p_window_ms < 1 then
    raise exception 'hit_rate_limit: limit and window must be positive';
  end if;

  -- one statement, so concurrent hits on the same key can't both slip through
  insert into rate_limits as r (key, count, reset_at)
  values (p_key, 1, clock_timestamp() + p_window_ms * interval '1 millisecond')
  on conflict (key) do update
    set count    = case when r.reset_at <= clock_timestamp() then 1 else r.count + 1 end,
        reset_at = case when r.reset_at <= clock_timestamp() then excluded.reset_at else r.reset_at end
  returning count into v_count;

  -- now and then, drop windows that ended over an hour ago
  if random() < 0.01 then
    delete from rate_limits where reset_at < clock_timestamp() - interval '1 hour';
  end if;

  return v_count <= p_limit;
end;
$$;

revoke all on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer, integer) to service_role;
