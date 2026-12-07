-- G-2: worksheet attempts (practice_attempts) feed XP, levels, streaks, badges,
-- weekly challenges, the leaderboard and learning stats, like legacy attempts do.
--
-- Worksheets allow retries and show the mark scheme afterwards, so:
--   * only a worksheet's FIRST try counts as a scored set (set counts, averages,
--     score badges, score challenges, leaderboard);
--   * a retry earns XP only for points gained over the student's best earlier try
--     (1 XP per 10 percentage points), so retrying can't farm XP;
--   * every attempt, retry or not, counts as practice for the daily streak.

-- ── One row per scored set: legacy attempts + first tries of worksheets ─────────
create or replace view public.scored_attempts as
  select a.user_id, a.score, a.created_at
    from public.worksheet_attempts a
  union all
  select f.user_id, f.score, f.created_at
    from (
      select distinct on (p.user_id, p.worksheet_id)
             p.user_id,
             floor(100.0 * p.awarded / p.available)::int as score,
             p.submitted_at as created_at
        from public.practice_attempts p
       order by p.user_id, p.worksheet_id, p.submitted_at, p.id
    ) f;

comment on view public.scored_attempts is
  'Legacy attempts plus the first try of each worksheet (score 0-100). Used by the gamification and stats functions only.';

-- only the security-definer functions below read it
revoke all on public.scored_attempts from public, anon, authenticated;

-- ── Shared XP / level / badge / challenge rules ─────────────────────────────────
-- p_score: the set's score (0-100), or null for a retry (no score badges).
-- p_xp:    XP to add.
create or replace function public.apply_attempt_gamification(p_user uuid, p_score integer, p_xp integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total_xp      int;
  v_new_level     int;
  v_cur_streak    int;
  v_sets          int;
  v_today         date := current_date;
  v_week_start    date;
  v_challenge_idx int;
  v_goal          int;
  v_metric        text;
  v_progress_val  int;
  v_progress_now  int;
  v_already_done  boolean;
  v_thresholds    int[] := array[0, 100, 250, 500, 900, 1400, 2000, 3000, 5000];
  v_i             int;
begin
  -- XP and level
  update profiles set total_xp = total_xp + greatest(p_xp, 0) where id = p_user
  returning total_xp into v_total_xp;
  if v_total_xp is null then
    return; -- no profile (user being deleted)
  end if;

  v_new_level := 1;
  for v_i in 1..9 loop
    if v_total_xp >= v_thresholds[v_i] then
      v_new_level := v_i;
    end if;
  end loop;
  update profiles set level = v_new_level where id = p_user and level is distinct from v_new_level;

  -- streak (already updated by the streak trigger)
  select current_streak into v_cur_streak from profiles where id = p_user;

  -- set-count badges
  select count(*) into v_sets from scored_attempts where user_id = p_user;
  if v_sets >= 1 then
    insert into user_badges (user_id, badge_id) values (p_user, 'first_step') on conflict do nothing;
  end if;
  if v_sets >= 5 then
    insert into user_badges (user_id, badge_id) values (p_user, 'on_a_roll') on conflict do nothing;
  end if;
  if v_sets >= 100 then
    insert into user_badges (user_id, badge_id) values (p_user, 'century') on conflict do nothing;
  end if;

  -- score badges (first tries and legacy sets only)
  if p_score is not null then
    if p_score >= 80 then
      insert into user_badges (user_id, badge_id) values (p_user, 'sharp_mind') on conflict do nothing;
    end if;
    if p_score = 100 then
      insert into user_badges (user_id, badge_id) values (p_user, 'perfectionist') on conflict do nothing;
    end if;
    if (select count(*) from scored_attempts where user_id = p_user and score = 100) >= 3 then
      insert into user_badges (user_id, badge_id) values (p_user, 'flawless') on conflict do nothing;
    end if;
  end if;

  -- streak badges
  if v_cur_streak >= 3 then
    insert into user_badges (user_id, badge_id) values (p_user, 'on_fire') on conflict do nothing;
  end if;
  if v_cur_streak >= 7 then
    insert into user_badges (user_id, badge_id) values (p_user, 'unstoppable') on conflict do nothing;
  end if;
  if v_cur_streak >= 30 then
    insert into user_badges (user_id, badge_id) values (p_user, 'immortal') on conflict do nothing;
  end if;

  -- level badges
  if v_new_level >= 2 then insert into user_badges (user_id, badge_id) values (p_user, 'lvl_scholar')     on conflict do nothing; end if;
  if v_new_level >= 3 then insert into user_badges (user_id, badge_id) values (p_user, 'lvl_thinker')     on conflict do nothing; end if;
  if v_new_level >= 4 then insert into user_badges (user_id, badge_id) values (p_user, 'lvl_achiever')    on conflict do nothing; end if;
  if v_new_level >= 5 then insert into user_badges (user_id, badge_id) values (p_user, 'lvl_expert')      on conflict do nothing; end if;
  if v_new_level >= 6 then insert into user_badges (user_id, badge_id) values (p_user, 'lvl_elite')       on conflict do nothing; end if;
  if v_new_level >= 7 then insert into user_badges (user_id, badge_id) values (p_user, 'lvl_master')      on conflict do nothing; end if;
  if v_new_level >= 8 then insert into user_badges (user_id, badge_id) values (p_user, 'lvl_legend')      on conflict do nothing; end if;
  if v_new_level >= 9 then insert into user_badges (user_id, badge_id) values (p_user, 'lvl_supersaiyan') on conflict do nothing; end if;

  -- weekly challenge (same 12-week cycle as src/features/gamification/types.ts)
  v_week_start    := v_today - ((extract(dow from v_today)::int + 6) % 7);
  v_challenge_idx := ((v_week_start - date '2024-01-01') / 7) % 12;

  insert into user_challenge_progress (user_id, week_start, challenge_index, progress)
  values (p_user, v_week_start, v_challenge_idx, 0)
  on conflict (user_id, week_start) do nothing;

  select completed into v_already_done
    from user_challenge_progress
   where user_id = p_user and week_start = v_week_start;

  if v_already_done then
    return;
  end if;

  case v_challenge_idx
    when 0  then v_goal := 5;  v_metric := 'sets';
    when 1  then v_goal := 3;  v_metric := 'score80';
    when 2  then v_goal := 3;  v_metric := 'streak';
    when 3  then v_goal := 10; v_metric := 'sets';
    when 4  then v_goal := 1;  v_metric := 'score100';
    when 5  then v_goal := 5;  v_metric := 'score70';
    when 6  then v_goal := 3;  v_metric := 'today';
    when 7  then v_goal := 5;  v_metric := 'score90';
    when 8  then v_goal := 7;  v_metric := 'sets';
    when 9  then v_goal := 3;  v_metric := 'score85';
    when 10 then v_goal := 5;  v_metric := 'streak';
    when 11 then v_goal := 2;  v_metric := 'score100';
    else         v_goal := 5;  v_metric := 'sets';
  end case;

  if v_metric = 'streak' then
    v_progress_val := v_cur_streak;
  elsif v_metric = 'today' then
    select count(*) into v_progress_val
      from scored_attempts
     where user_id = p_user and created_at::date = v_today;
  else
    select count(*) into v_progress_val
      from scored_attempts
     where user_id = p_user
       and created_at >= v_week_start
       and created_at <  v_week_start + interval '7 days'
       and score >= case v_metric
                      when 'score70'  then 70
                      when 'score80'  then 80
                      when 'score85'  then 85
                      when 'score90'  then 90
                      when 'score100' then 100
                      else 0
                    end;
  end if;

  v_progress_now := least(coalesce(v_progress_val, 0), v_goal);

  update user_challenge_progress
     set progress     = v_progress_now,
         completed    = (v_progress_now >= v_goal),
         completed_at = case when v_progress_now >= v_goal and completed_at is null then now() else completed_at end
   where user_id = p_user and week_start = v_week_start;

  if v_progress_now >= v_goal then
    insert into user_badges (user_id, badge_id) values (p_user, 'weekly_warrior') on conflict do nothing;
  end if;
end;
$$;

revoke all on function public.apply_attempt_gamification(uuid, integer, integer) from public, anon, authenticated;

-- ── Legacy attempts: same rules as before, now through the shared function ──────
create or replace function public.process_attempt_gamification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.apply_attempt_gamification(new.user_id, coalesce(new.score, 0), 10 + coalesce(new.score, 0) / 10);
  return new;
end;
$$;

-- ── Worksheet attempts ───────────────────────────────────────────────────────────
create or replace function public.process_practice_attempt_gamification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_score     int := floor(100.0 * new.awarded / new.available)::int;
  v_prev_best int;
  v_topics    int;
begin
  select max(floor(100.0 * awarded / available)::int)
    into v_prev_best
    from practice_attempts
   where user_id = new.user_id and worksheet_id = new.worksheet_id and id <> new.id;

  if v_prev_best is null then
    -- first try: a scored set
    perform public.apply_attempt_gamification(new.user_id, v_score, 10 + v_score / 10);
  else
    -- retry: XP only for improvement, no score badges
    perform public.apply_attempt_gamification(new.user_id, null, greatest(v_score - v_prev_best, 0) / 10);
  end if;

  -- explorer: worksheets tried in 3 different topics
  select count(distinct (w.subject_id, w.topic_id))
    into v_topics
    from practice_attempts a
    join practice_worksheets w on w.id = a.worksheet_id
   where a.user_id = new.user_id;
  if v_topics >= 3 then
    insert into user_badges (user_id, badge_id) values (new.user_id, 'explorer') on conflict do nothing;
  end if;

  return new;
end;
$$;

-- ── Stats read scored sets from both flows ───────────────────────────────────────
create or replace function public.refresh_user_learning_stats(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_attempt_count integer;
  v_avg_score numeric(5,1);
  v_best_score integer;
  v_last_attempt_at timestamptz;
begin
  select count(*)::integer,
         coalesce(round(avg(score)::numeric, 1), 0),
         coalesce(max(score), 0),
         max(created_at)
    into v_attempt_count, v_avg_score, v_best_score, v_last_attempt_at
    from public.scored_attempts
   where user_id = target_user_id;

  insert into public.user_learning_stats (user_id, attempt_count, avg_score, best_score, last_attempt_at, updated_at)
  values (target_user_id, coalesce(v_attempt_count, 0), coalesce(v_avg_score, 0), coalesce(v_best_score, 0), v_last_attempt_at, now())
  on conflict (user_id) do update
    set attempt_count = excluded.attempt_count,
        avg_score = excluded.avg_score,
        best_score = excluded.best_score,
        last_attempt_at = excluded.last_attempt_at,
        updated_at = now();
end;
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
  select coalesce(nullif(trim(p.full_name), ''), split_part(u.email, '@', 1)), p.current_streak, p.level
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

-- ── Triggers on practice_attempts (run in name order: streak, XP, stats) ────────
-- The streak function only uses new.user_id, so it works for both tables.
create trigger on_practice_attempt_1_streak
  after insert on public.practice_attempts
  for each row execute function public.update_user_streak();

create trigger on_practice_attempt_2_gamification
  after insert on public.practice_attempts
  for each row execute function public.process_practice_attempt_gamification();

create trigger on_practice_attempt_3_learning_stats
  after insert or delete on public.practice_attempts
  for each row execute function public.sync_user_learning_stats_from_attempt();

create trigger on_practice_attempt_4_leaderboard
  after insert or delete on public.practice_attempts
  for each row execute function public.sync_leaderboard_stats_from_attempt();

-- ── Backfill stats for anyone who already has worksheet attempts ────────────────
-- (XP and badges start from the next attempt; stats are recomputed, so they're exact.)
do $$
declare
  v_user uuid;
begin
  for v_user in select distinct user_id from public.practice_attempts loop
    if public.user_exists(v_user) then
      perform public.refresh_user_learning_stats(v_user);
      perform public.refresh_leaderboard_stats_for_user(v_user);
    end if;
  end loop;
end;
$$;
