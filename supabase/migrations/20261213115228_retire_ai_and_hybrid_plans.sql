-- E14: AI practice was removed, so the AI-only and hybrid plans are no longer sold.
-- Retired, not deleted: anyone still on one keeps it (and paid access) until the period ends,
-- and old payment requests and subscriptions keep their plan.
update public.billing_plans
set active = false
where id in ('ai_spark', 'ai_flow', 'ai_master', 'hybrid_plus', 'hybrid_pro', 'hybrid_elite');
