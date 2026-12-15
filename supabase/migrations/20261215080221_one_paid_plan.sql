-- One paid plan (owner decision 2026-12-15): Essential at 299 BDT a month, priced to cover
-- written-answer marking (M-12). Focus and Scholar gave the same access, so they are no longer
-- sold. Retired, not deleted: anyone on them keeps paid access until their period ends, and old
-- payment requests and subscriptions keep their plan.
update public.billing_plans set price_bdt = 299 where id = 'curated_essential';

update public.billing_plans
set active = false
where id in ('curated_focus', 'curated_scholar');
