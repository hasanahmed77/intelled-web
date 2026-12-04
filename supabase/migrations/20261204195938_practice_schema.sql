-- Practice schema for the restructured product (backlog D-1).
--
-- Catalogue: subjects -> papers -> topics -> worksheets -> questions.
-- Written only by the publish script (service role). Students read it.
--
-- practice_questions.content is what a student may see (stems, parts,
-- answer box shapes). Everything needed to mark it (answers, mark rules,
-- mark scheme, explanations) is in practice_answer_keys, which no student
-- or visitor can read: RLS is on and there are no policies for them.
--
-- Rows are retired (active = false), never deleted, so attempts on older
-- content stay valid.

create table public.practice_subjects (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null,
  qualification text not null,          -- e.g. 'O Level'
  code text not null,                   -- Pearson code, e.g. '4MB1'
  sort_order int not null default 0,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.practice_papers (
  subject_id text not null references public.practice_subjects (id),
  paper int not null check (paper > 0),
  name text not null,
  questions_per_worksheet int not null check (questions_per_worksheet > 0),
  updated_at timestamptz not null default now(),
  primary key (subject_id, paper)
);

create table public.practice_topics (
  subject_id text not null references public.practice_subjects (id),
  id text not null check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  label text not null,
  section int not null,
  spec_refs text[] not null,
  papers int[] not null,
  sort_order int not null,
  updated_at timestamptz not null default now(),
  primary key (subject_id, id)
);

create table public.practice_worksheets (
  id text primary key,                  -- e.g. maths-b-p1-sets-easy-03
  subject_id text not null references public.practice_subjects (id),
  paper int not null,
  topic_id text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  number int not null check (number > 0),
  marks int not null check (marks > 0),
  content_hash text not null,           -- hash of its question hashes, for change detection
  active boolean not null default true,
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (subject_id, paper) references public.practice_papers (subject_id, paper),
  foreign key (subject_id, topic_id) references public.practice_topics (subject_id, id),
  unique (subject_id, paper, topic_id, difficulty, number)
);

create index practice_worksheets_browse_idx
  on public.practice_worksheets (subject_id, paper, topic_id, difficulty, number)
  where active;

create table public.practice_questions (
  id text primary key,                  -- worksheet id + position, e.g. ...-easy-03-q07
  worksheet_id text not null references public.practice_worksheets (id),
  position int not null check (position > 0),
  template_id text not null,
  seed bigint not null,
  marks int not null check (marks > 0),
  content jsonb not null,               -- student-visible only
  content_hash text not null,
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (worksheet_id, position)
);

create table public.practice_answer_keys (
  question_id text primary key references public.practice_questions (id),
  key jsonb not null,                   -- answers, rules, mark schemes, explanations
  updated_at timestamptz not null default now()
);

create table public.practice_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  worksheet_id text not null references public.practice_worksheets (id),
  responses jsonb not null,             -- what the student entered, keyed question/part/box
  result jsonb not null,                -- marks per question and part, as marked at submission
  question_hashes jsonb not null,       -- content hash of each question marked, for later audits
  awarded int not null check (awarded >= 0),
  available int not null check (available > 0 and awarded <= available),
  submitted_at timestamptz not null default now()
);

create index practice_attempts_user_idx on public.practice_attempts (user_id, submitted_at desc);
create index practice_attempts_worksheet_idx on public.practice_attempts (user_id, worksheet_id);

-- Row-level security ----------------------------------------------------------

alter table public.practice_subjects enable row level security;
alter table public.practice_papers enable row level security;
alter table public.practice_topics enable row level security;
alter table public.practice_worksheets enable row level security;
alter table public.practice_questions enable row level security;
alter table public.practice_answer_keys enable row level security;
alter table public.practice_attempts enable row level security;

-- The catalogue is readable by anyone (it's browsable before signing in).
create policy "catalogue: read active subjects" on public.practice_subjects
  for select to anon, authenticated using (active);
create policy "catalogue: read papers" on public.practice_papers
  for select to anon, authenticated using (true);
create policy "catalogue: read topics" on public.practice_topics
  for select to anon, authenticated using (true);
create policy "catalogue: read active worksheets" on public.practice_worksheets
  for select to anon, authenticated using (active);

-- Question content needs a signed-in student.
create policy "questions: signed-in students read active questions" on public.practice_questions
  for select to authenticated using (active);

-- practice_answer_keys: no policies. Only the service role (server) reads it.

-- Attempts: students read their own. Only the server inserts, after marking,
-- so a student can't write their own score.
create policy "attempts: read own" on public.practice_attempts
  for select to authenticated using (user_id = auth.uid());

-- Explicitly no insert/update/delete grants for API roles on any of these tables.
revoke insert, update, delete on
  public.practice_subjects,
  public.practice_papers,
  public.practice_topics,
  public.practice_worksheets,
  public.practice_questions,
  public.practice_answer_keys,
  public.practice_attempts
from anon, authenticated;
revoke all on public.practice_answer_keys from anon, authenticated;
