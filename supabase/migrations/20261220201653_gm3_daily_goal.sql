-- GM-3 daily goal and GM-4 results celebration.
--  * profiles.daily_goal_xp: the student's daily XP goal (Casual 15, Regular 30, Serious 50, Intense 80;
--    the same list as DAILY_GOALS in src/features/gamification/daily-goal.ts). Set by the server only.
--  * daily_xp: XP earned per student per day (UTC, like the streak), kept by the attempt trigger.
--  * practice_attempts.xp_awarded: the XP an attempt earned, for the results page (null before GM-4).

alter table public.profiles
  add column if not exists daily_goal_xp integer not null default 30
  constraint profiles_daily_goal_xp_check check (daily_goal_xp in (15, 30, 50, 80));

create table if not exists public.daily_xp (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  xp integer not null default 0 check (xp >= 0),
  primary key (user_id, day)
);

alter table public.daily_xp enable row level security;
revoke all on public.daily_xp from anon, authenticated;
grant select on public.daily_xp to authenticated;
create policy "daily xp: read own" on public.daily_xp for select to authenticated using (auth.uid() = user_id);

alter table public.practice_attempts add column if not exists xp_awarded integer;

-- Same XP rules as before (first try: 10 + score/10; retry: improvement/10), now also
-- recorded on the attempt and added to today's total.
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
  v_xp        int;
begin
  select max(floor(100.0 * awarded / available)::int)
    into v_prev_best
    from practice_attempts
   where user_id = new.user_id and worksheet_id = new.worksheet_id and id <> new.id;

  if v_prev_best is null then
    -- first try: a scored set
    v_xp := 10 + v_score / 10;
    perform public.apply_attempt_gamification(new.user_id, v_score, v_xp);
  else
    -- retry: XP only for improvement, no score badges
    v_xp := greatest(v_score - v_prev_best, 0) / 10;
    perform public.apply_attempt_gamification(new.user_id, null, v_xp);
  end if;

  update practice_attempts set xp_awarded = v_xp where id = new.id;

  if v_xp > 0 and public.user_exists(new.user_id) then
    insert into daily_xp (user_id, day, xp)
    values (new.user_id, (now() at time zone 'utc')::date, v_xp)
    on conflict (user_id, day) do update set xp = daily_xp.xp + excluded.xp;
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
