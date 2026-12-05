-- Reconcile the migrations with the production database.
--
-- Production was built by running the old supabase-*.sql files by hand, with
-- some later edits made directly in the database. A schema comparison on
-- 2026-12-06 (production dump vs a fresh database built from migrations)
-- found these differences. This migration makes both end up identical,
-- keeping whichever version is correct:
--
--   keep_worksheets_within_plan_limit  production's (newer: curated + AI limits)
--   ensure_billing_defaults            migrations' (fills the split counters)
--   on_attempt_refresh_leaderboard_stats  migrations' (also refreshes on delete)
--   user_topic_mastery primary key     topic_key (what the code upserts on)
--   user_topic_mastery_user_subject_idx  migrations' (orders by topic_label)
--   static_question_sets_lookup_idx    migrations' (covers difficulty/language/variant)
--   duplicate static_question_sets unique constraint  dropped (only in migrations)
--   billing_plans interval check       production's (still allows 'weekly')
--   worksheets.questions, worksheet_attempts.answers defaults  production's ('[]')
--   keep_only_last_10_worksheets       dropped (dead; already gone in production)
--
-- Safe on both: every step is idempotent.

-- Production's version: free plan keeps its lifetime limit; paid plans keep
-- their curated + AI allowance for the period.
create or replace function public.keep_worksheets_within_plan_limit()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_plan_id text;
  v_keep_limit int;
  v_lifetime_limit int;
  v_static_limit int;
  v_ai_limit int;
begin
  select plan_id
    into v_plan_id
    from public.user_subscriptions
   where user_id = new.user_id;

  v_plan_id := coalesce(v_plan_id, 'free');

  select lifetime_worksheet_limit,
         static_problem_sets_per_period,
         ai_problem_sets_per_period
    into v_lifetime_limit, v_static_limit, v_ai_limit
    from public.billing_plans
   where id = v_plan_id;

  if v_plan_id = 'free' then
    v_keep_limit := coalesce(v_lifetime_limit, 2);
  else
    v_keep_limit := coalesce(v_static_limit, 0) + coalesce(v_ai_limit, 0);
  end if;

  delete from public.worksheets
   where id in (
     select id
       from public.worksheets
      where user_id = new.user_id
      order by created_at desc, id desc
      offset v_keep_limit
   );

  return new;
end;
$$;

-- Migrations' version: also initialises the split free/period counters.
create or replace function public.ensure_billing_defaults(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  insert into public.user_subscriptions (
    user_id,
    plan_id,
    status,
    auto_renew,
    cancel_at_period_end,
    provider
  )
  values (p_user_id, 'free', 'active', false, false, 'internal')
  on conflict (user_id) do nothing;

  insert into public.usage_counters (
    user_id,
    free_worksheets_used_lifetime,
    free_static_problem_sets_used_lifetime,
    free_ai_problem_sets_used_lifetime,
    period_worksheets_used,
    period_static_problem_sets_used,
    period_ai_problem_sets_used,
    period_anchor
  )
  values (p_user_id, 0, 0, 0, 0, 0, 0, null)
  on conflict (user_id) do nothing;
end;
$$;

-- Refresh leaderboard stats when attempts are deleted too.
drop trigger if exists on_attempt_refresh_leaderboard_stats on public.worksheet_attempts;
create trigger on_attempt_refresh_leaderboard_stats
after insert or delete on public.worksheet_attempts
for each row execute function public.sync_leaderboard_stats_from_attempt();

-- Topic mastery is keyed by topic_key (refresh_user_topic_mastery upserts on it).
-- topic_key is NOT NULL and already unique (user_topic_mastery_topic_key_idx).
alter table public.user_topic_mastery drop constraint if exists user_topic_mastery_pkey;
alter table public.user_topic_mastery
  add constraint user_topic_mastery_pkey primary key (user_id, education_type, subject, topic_key);

drop index if exists public.user_topic_mastery_user_subject_idx;
create index user_topic_mastery_user_subject_idx
  on public.user_topic_mastery (user_id, education_type, subject, mastery_rank desc, topic_label);

-- Question bank lookups filter on difficulty, language and variant as well.
drop index if exists public.static_question_sets_lookup_idx;
create index static_question_sets_lookup_idx
  on public.static_question_sets (education_type, subject, topic, difficulty, language, active, variant_index);

-- Same columns as static_question_sets_variant_unique; only the migrations had both.
alter table public.static_question_sets
  drop constraint if exists static_question_sets_education_type_subject_topic_language__key;

-- Production still allows the retired 'weekly' interval; keep that so old rows stay valid.
alter table public.billing_plans drop constraint if exists billing_plans_interval_check;
alter table public.billing_plans
  add constraint billing_plans_interval_check check (interval in ('free', 'weekly', 'monthly', 'yearly'));

alter table public.worksheets alter column questions set default '[]'::jsonb;
alter table public.worksheet_attempts alter column answers set default '[]'::jsonb;

drop function if exists public.keep_only_last_10_worksheets();
