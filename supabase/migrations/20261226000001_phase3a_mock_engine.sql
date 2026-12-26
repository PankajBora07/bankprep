-- =====================================================================
-- Migration: 20261226000001_phase3a_mock_engine.sql
-- Project:   BANKPREP by Pankaj Bora
-- Purpose:   Phase 3A Advanced Mock Test Engine & History Protection
--            1. Protect mock_attempts from CASCADE delete (ON DELETE SET NULL)
--            2. Add soft-archive (is_archived) & instructions on mock_tests
--            3. Add shared stimulus/passage support on questions (RC/DI/Puzzles)
-- Safety:    Idempotent, additive, preserves 100% of existing student data.
-- =====================================================================

-- 1. Protect student mock attempt history from accidental mock test deletion
alter table public.mock_attempts alter column mock_id drop not null;

do $$
declare
  fk_name text;
begin
  select tc.constraint_name into fk_name
  from information_schema.table_constraints tc
  join information_schema.key_column_usage kcu
    on tc.constraint_name = kcu.constraint_name
   and tc.table_schema = kcu.table_schema
  where tc.table_schema = 'public'
    and tc.table_name = 'mock_attempts'
    and tc.constraint_type = 'FOREIGN KEY'
    and kcu.column_name = 'mock_id'
  limit 1;

  if fk_name is not null then
    execute format('alter table public.mock_attempts drop constraint %I', fk_name);
  end if;
end $$;

alter table public.mock_attempts
  add constraint mock_attempts_mock_id_fkey
  foreign key (mock_id) references public.mock_tests (id) on delete set null;

-- 2. Soft-archive & custom test instructions on mock_tests
alter table public.mock_tests add column if not exists is_archived boolean not null default false;
alter table public.mock_tests add column if not exists instructions text;

create index if not exists idx_mock_tests_archived on public.mock_tests (is_archived, exam_id, stage);

-- 3. Grouped Reading Comprehension / DI / Puzzle stimulus fields on questions
alter table public.questions add column if not exists stimulus_id text;
alter table public.questions add column if not exists stimulus_title text;
alter table public.questions add column if not exists stimulus_text text;

create index if not exists idx_questions_stimulus on public.questions (stimulus_id) where stimulus_id is not null;
