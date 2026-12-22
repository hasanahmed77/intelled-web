-- Promoter codes (owner decision 2026-12-22): a student's first payment is cheaper with a
-- promoter's code, and the promoter earns a share of each approved payment that student makes,
-- for a limited number of payments. The owner pays promoters by hand and records it here.

create table public.promoters (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{3,20}$'),
  name text not null check (length(trim(name)) between 1 and 80),
  payout_number text,
  commission_percent integer not null default 20 check (commission_percent between 0 and 50),
  discount_bdt integer not null default 50 check (discount_bdt between 0 and 200),
  max_payments integer not null default 6 check (max_payments between 1 and 24),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- The code used on a payment (first payment only) and what it took off the price.
alter table public.manual_payment_requests
  add column promoter_id uuid references public.promoters(id),
  add column discount_bdt integer not null default 0 check (discount_bdt >= 0);
create index manual_payment_requests_promoter_id_idx on public.manual_payment_requests (promoter_id);

-- What promoters earned. Kept when a student deletes their account, so balances never change.
create table public.promoter_commissions (
  id uuid primary key default gen_random_uuid(),
  promoter_id uuid not null references public.promoters(id),
  user_id uuid references auth.users(id) on delete set null,
  payment_request_id uuid unique references public.manual_payment_requests(id) on delete set null,
  is_first boolean not null,
  amount_bdt integer not null check (amount_bdt >= 0),
  created_at timestamptz not null default now()
);
create index promoter_commissions_promoter_id_idx on public.promoter_commissions (promoter_id);
create index promoter_commissions_user_id_idx on public.promoter_commissions (user_id);

create table public.promoter_payouts (
  id uuid primary key default gen_random_uuid(),
  promoter_id uuid not null references public.promoters(id),
  amount_bdt integer not null check (amount_bdt > 0),
  reference text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index promoter_payouts_promoter_id_idx on public.promoter_payouts (promoter_id);

-- Server only: students and visitors can't read or write any of it.
alter table public.promoters enable row level security;
alter table public.promoter_commissions enable row level security;
alter table public.promoter_payouts enable row level security;
revoke all on public.promoters, public.promoter_commissions, public.promoter_payouts from anon, authenticated;
grant all on public.promoters, public.promoter_commissions, public.promoter_payouts to service_role;

-- When a payment is approved, its promoter earns their share: the code on the payment, or for a
-- later payment the promoter who brought the student, until max_payments is reached. Turning a
-- code off stops new students using it; students it already brought keep earning.
create function public.award_promoter_commission()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_promoter_id uuid := new.promoter_id;
  v_promoter public.promoters%rowtype;
  v_paid integer;
begin
  select count(*) into v_paid from promoter_commissions where user_id = new.user_id;
  if v_paid > 0 then
    select promoter_id into v_promoter_id
      from promoter_commissions where user_id = new.user_id order by created_at, id limit 1;
  end if;
  if v_promoter_id is null then
    return new;
  end if;

  select * into v_promoter from promoters where id = v_promoter_id;
  if v_paid >= v_promoter.max_payments then
    return new;
  end if;

  insert into promoter_commissions (promoter_id, user_id, payment_request_id, is_first, amount_bdt)
  values (v_promoter_id, new.user_id, new.id, v_paid = 0, round(new.amount_bdt * v_promoter.commission_percent / 100.0))
  on conflict (payment_request_id) do nothing;
  return new;
end;
$$;
revoke execute on function public.award_promoter_commission() from public, anon, authenticated;

create trigger manual_payment_approved_commission
  after update of status on public.manual_payment_requests
  for each row
  when (new.status = 'approved' and old.status is distinct from 'approved')
  execute function public.award_promoter_commission();

-- One row per promoter with what they earned, were paid and are owed.
create view public.promoter_balances with (security_invoker = true) as
select p.*,
       coalesce(c.students, 0)::integer as students,
       coalesce(c.earned, 0)::integer as earned_bdt,
       coalesce(o.paid, 0)::integer as paid_bdt,
       (coalesce(c.earned, 0) - coalesce(o.paid, 0))::integer as owed_bdt
  from public.promoters p
  left join (select promoter_id, count(*) filter (where is_first) as students, sum(amount_bdt) as earned
               from public.promoter_commissions group by promoter_id) c on c.promoter_id = p.id
  left join (select promoter_id, sum(amount_bdt) as paid
               from public.promoter_payouts group by promoter_id) o on o.promoter_id = p.id;
revoke all on public.promoter_balances from anon, authenticated;
grant select on public.promoter_balances to service_role;
