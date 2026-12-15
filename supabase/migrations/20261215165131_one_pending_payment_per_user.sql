-- One payment at a time: a student can't submit another bKash payment while one is waiting for review.
-- The app checks first; this index holds it when two submits race.
create unique index if not exists manual_payment_requests_one_pending_per_user
  on public.manual_payment_requests (user_id)
  where status = 'pending';
