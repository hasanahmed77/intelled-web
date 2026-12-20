-- Security: students could write to billing, profile and gamification tables straight
-- through the public API (anon key + their own session), e.g. set their subscription to a
-- paid plan, call activate_dummy_subscription, or set their own XP. Every write the app
-- makes goes through the server with the service role, so students (and visitors) get no
-- direct write access at all, and the security-definer helpers are server-only.

-- 1. No direct writes from the browser, on any table, now or in future tables.
revoke insert, update, delete, truncate on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke insert, update, delete, truncate on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke insert, update, delete, truncate on tables from anon, authenticated;

-- The write policies those grants backed are gone too (the service role bypasses RLS).
drop policy if exists "Profiles can be inserted by owners" on public.profiles;
drop policy if exists "Profiles can be updated by owners" on public.profiles;
drop policy if exists "Users can insert own subscriptions" on public.user_subscriptions;
drop policy if exists "Users can update own subscriptions" on public.user_subscriptions;
drop policy if exists "Users can insert own usage counters" on public.usage_counters;
drop policy if exists "Users can update own usage counters" on public.usage_counters;
drop policy if exists "Users can insert own transactions" on public.payment_transactions;
drop policy if exists "Users can insert own subscription events" on public.subscription_events;
drop policy if exists "Users can update own notifications" on public.user_notifications;
drop policy if exists "Users can insert own manual payment requests" on public.manual_payment_requests;

-- 2. Badges and weekly challenge progress had RLS off: anyone could read everyone's,
--    and students could award badges to anyone. Students now read only their own.
alter table public.user_badges enable row level security;
alter table public.user_challenge_progress enable row level security;
revoke all on public.user_badges, public.user_challenge_progress from anon;
grant select on public.user_badges, public.user_challenge_progress to authenticated;

drop policy if exists "badges: read own" on public.user_badges;
create policy "badges: read own" on public.user_badges for select to authenticated using (auth.uid() = user_id);
drop policy if exists "challenge progress: read own" on public.user_challenge_progress;
create policy "challenge progress: read own" on public.user_challenge_progress for select to authenticated using (auth.uid() = user_id);

-- 3. Security-definer helpers are for triggers and the server only.
do $$
declare
  f record;
begin
  for f in
    select p.oid::regprocedure as sig
      from pg_proc p
     where p.pronamespace = 'public'::regnamespace
       and p.proname in (
         'activate_dummy_subscription', 'cancel_my_subscription', 'consume_worksheet_credit',
         'refund_worksheet_credit', 'ensure_billing_defaults', 'log_subscription_event',
         'refresh_subscription_state', 'refresh_leaderboard_stats_for_user', 'refresh_user_learning_stats',
         'refresh_user_notification_counter', 'refresh_user_topic_mastery', 'user_exists'
       )
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.sig);
    execute format('grant execute on function %s to service_role', f.sig);
  end loop;
end;
$$;
