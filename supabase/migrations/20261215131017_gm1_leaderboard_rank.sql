-- GM-1 / GM-2: a student's leaderboard position, wherever they are (not just the top 10).
-- Ranking everywhere: sets done (desc), average score (desc), who got there first
-- (last_attempt_at asc), then user id so ties never swap places.

create index if not exists leaderboard_stats_rank_idx
  on public.leaderboard_stats (attempt_count desc, avg_score desc, last_attempt_at asc, user_id asc);

create or replace function public.leaderboard_position(p_user uuid)
returns table (rank integer, display_name text, attempt_count integer, avg_score numeric, current_streak integer, level integer)
language sql
stable
security definer
set search_path = public
as $$
  select
    (select count(*)::integer + 1
       from public.leaderboard_stats o
      where (-o.attempt_count, -o.avg_score, o.last_attempt_at, o.user_id)
          < (-m.attempt_count, -m.avg_score, m.last_attempt_at, m.user_id)),
    m.display_name, m.attempt_count, m.avg_score, m.current_streak, m.level
  from public.leaderboard_stats m
  where m.user_id = p_user;
$$;

-- Called by the server only (service role); students never look up anyone's position directly.
revoke all on function public.leaderboard_position(uuid) from public, anon, authenticated;
grant execute on function public.leaderboard_position(uuid) to service_role;
