-- One payment, kept for good (owner decision 2026-12-25): Full access is 199 BDT, paid once.
-- ('weekly' stays allowed: production still has that retired plan.)
-- A once-only plan has no end date: subscriptions on it have period_end null.
alter table public.billing_plans drop constraint if exists billing_plans_interval_check;
alter table public.billing_plans add constraint billing_plans_interval_check
  check (interval in ('free', 'weekly', 'monthly', 'yearly', 'once'));

update public.billing_plans
   set name = 'Full access', price_bdt = 199, interval = 'once', duration_days = 0, updated_at = now()
 where id = 'curated_essential';

-- Anyone whose paid month is still running already paid more than the new price: theirs stays on for good.
update public.user_subscriptions
   set plan_id = 'curated_essential', period_end = null, cancel_at_period_end = false, auto_renew = false, updated_at = now()
 where status = 'active'
   and plan_id in ('curated_essential', 'curated_focus', 'curated_scholar')
   and period_end > now();
