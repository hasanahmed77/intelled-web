-- L-1: the legacy sets (AI and curated) become a read-only archive.
-- Nothing is deleted. Accounts, XP, levels, streaks, badges and challenges are on
-- profiles / user_badges / user_challenge_progress, which the new flow uses as is,
-- and legacy attempts keep counting in the stats through scored_attempts (G-2).

-- 1. Stop deleting a student's oldest sets when they go over their plan's limit.
drop trigger if exists trg_keep_worksheets_within_plan_limit on public.worksheets;
drop function if exists public.keep_worksheets_within_plan_limit();

-- 2. Students can read their archive but no longer create, submit, change or delete it.
--    (Direct inserts into worksheet_attempts would also have earned XP since G-2.)
drop policy if exists "Worksheets are insertable by owners" on public.worksheets;
drop policy if exists "Worksheets are deletable by owners" on public.worksheets;
drop policy if exists "Attempts are insertable by owners" on public.worksheet_attempts;
drop policy if exists "Static topic progress is insertable by owners" on public.user_static_topic_progress;
drop policy if exists "Static topic progress is updatable by owners" on public.user_static_topic_progress;

revoke insert, update, delete on
  public.worksheets,
  public.worksheet_attempts,
  public.worksheet_answer_keys,
  public.static_question_sets,
  public.user_static_topic_progress,
  public.user_topic_mastery
from anon, authenticated;

comment on table public.worksheets is 'Legacy sets (AI and curated). Read-only archive since L-1; new practice is in practice_*.';
comment on table public.worksheet_attempts is 'Legacy attempts. Read-only archive since L-1; still counted in stats through scored_attempts.';
comment on table public.static_question_sets is 'Legacy curated question bank. Read-only since L-1.';
comment on table public.user_static_topic_progress is 'Legacy curated variant rotation. Frozen since L-1.';
comment on table public.user_topic_mastery is 'Legacy per-topic mastery. Frozen since L-1; the guided path replaces it.';
