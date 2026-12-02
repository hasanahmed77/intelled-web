-- Fix: deleting a user who has attempts or notifications failed with
-- "Database error deleting user".
--
-- Deleting auth.users cascades to worksheets, worksheet_attempts and
-- user_notifications. Their AFTER DELETE triggers rebuilt per-user stats rows,
-- which reference auth.users, after the user row was already gone, so the
-- whole delete failed with a foreign-key violation.
--
-- Each sync trigger now skips the rebuild when the user no longer exists.
-- The stats rows themselves are removed by their own ON DELETE CASCADE.

create or replace function public.user_exists(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = auth
as $$
  select exists (select 1 from auth.users where id = target_user_id);
$$;

create or replace function public.sync_user_learning_stats_from_attempt()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.user_exists(coalesce(new.user_id, old.user_id)) then
    perform public.refresh_user_learning_stats(coalesce(new.user_id, old.user_id));
  end if;
  return coalesce(new, old);
end;
$$;

create or replace function public.sync_leaderboard_stats_from_attempt()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if public.user_exists(coalesce(new.user_id, old.user_id)) then
    perform public.refresh_leaderboard_stats_for_user(coalesce(new.user_id, old.user_id));
  end if;
  return coalesce(new, old);
end;
$$;

create or replace function public.sync_user_notification_counter()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.user_exists(coalesce(new.user_id, old.user_id)) then
    perform public.refresh_user_notification_counter(coalesce(new.user_id, old.user_id));
  end if;
  return coalesce(new, old);
end;
$$;

create or replace function public.sync_user_topic_mastery_from_worksheet_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.source = 'static'
    and old.education_type is not null
    and old.subject is not null
    and old.topic_key is not null
    and public.user_exists(old.user_id)
  then
    perform public.refresh_user_topic_mastery(old.user_id, old.education_type, old.subject, old.topic_key);
  end if;
  return old;
end;
$$;
