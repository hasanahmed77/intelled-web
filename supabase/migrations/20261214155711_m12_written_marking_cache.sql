-- M-12: second opinions on written-answer points, so the same answer to the
-- same point is never sent to OpenAI twice. One row per point verdict, keyed
-- by a hash of the model, question, point and normalised answer. No user data.

create table public.written_marking_cache (
  key        text primary key,
  met        boolean     not null,
  quote      text,
  model      text        not null,
  created_at timestamptz not null default now()
);

comment on table public.written_marking_cache is
  'Second-opinion verdicts on written-answer points (M-12). Written and read only by the server (service role).';

-- no policies: students and visitors can't read or write it
alter table public.written_marking_cache enable row level security;
revoke all on public.written_marking_cache from public, anon, authenticated;
grant select, insert, update on public.written_marking_cache to service_role;
