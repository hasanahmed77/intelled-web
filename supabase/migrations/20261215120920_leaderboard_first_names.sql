-- The public leaderboard shows first names only (owner decision 2026-12-15).
-- Before this it showed the full name, or the email address before the @ when no name was given
-- (sign-up saves the email prefix as the name when the name box is left blank). Most students are
-- under 18, so: the first word of the name; "Student" when there is no real name.

create or replace function public.leaderboard_first_name(p_full_name text, p_email text)
returns text
language sql
immutable
as $$
  select case
    when nullif(trim(p_full_name), '') is null
      or trim(p_full_name) like '%@%'
      or lower(trim(p_full_name)) = lower(split_part(coalesce(p_email, ''), '@', 1))
      then 'Student'
    else left(split_part(regexp_replace(trim(p_full_name), '\s+', ' ', 'g'), ' ', 1), 24)
  end
$$;

create or replace function public.refresh_leaderboard_stats_for_user(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_display_name text;
  v_attempt_count integer;
  v_avg_score numeric(5,1);
  v_current_streak integer;
  v_level integer;
  v_last_attempt_at timestamptz;
begin
  select public.leaderboard_first_name(p.full_name, u.email), p.current_streak, p.level
    into v_display_name, v_current_streak, v_level
    from public.profiles p
    join auth.users u on u.id = p.id
   where p.id = target_user_id;

  if v_display_name is null then
    delete from public.leaderboard_stats where user_id = target_user_id;
    return;
  end if;

  select count(*)::integer, coalesce(round(avg(score)::numeric, 1), 0), max(created_at)
    into v_attempt_count, v_avg_score, v_last_attempt_at
    from public.scored_attempts
   where user_id = target_user_id;

  if coalesce(v_attempt_count, 0) <= 0 then
    delete from public.leaderboard_stats where user_id = target_user_id;
    return;
  end if;

  insert into public.leaderboard_stats (user_id, display_name, attempt_count, avg_score, current_streak, level, last_attempt_at, updated_at)
  values (target_user_id, v_display_name, v_attempt_count, v_avg_score, coalesce(v_current_streak, 0), coalesce(v_level, 1), v_last_attempt_at, now())
  on conflict (user_id) do update
    set display_name = excluded.display_name,
        attempt_count = excluded.attempt_count,
        avg_score = excluded.avg_score,
        current_streak = excluded.current_streak,
        level = excluded.level,
        last_attempt_at = excluded.last_attempt_at,
        updated_at = now();
end;
$$;

-- Existing rows.
update public.leaderboard_stats l
   set display_name = public.leaderboard_first_name(p.full_name, u.email),
       updated_at = now()
  from public.profiles p
  join auth.users u on u.id = p.id
 where p.id = l.user_id;
