-- Published questions never change. When a question's content changes, the publish script retires
-- the old row and inserts a new one at the same worksheet position, so past attempts still show the
-- questions they were marked on. Only one ACTIVE question may hold a worksheet position.

alter table public.practice_questions drop constraint practice_questions_worksheet_id_position_key;

create unique index practice_questions_active_position_idx
  on public.practice_questions (worksheet_id, position)
  where active;

-- Lookups of every question at a position (active or retired) when publishing.
create index practice_questions_position_idx
  on public.practice_questions (worksheet_id, position);
