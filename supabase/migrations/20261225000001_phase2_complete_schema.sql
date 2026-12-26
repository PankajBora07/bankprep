-- =====================================================================
-- Migration: 20261225000001_phase2_complete_schema.sql
-- Project:   BANKPREP by Pankaj Bora
-- Purpose:   Phase 2 complete normalized PostgreSQL schema with FKs,
--            indexes, RLS, XP/badges, topic completions, and seed catalog.
-- Safety:    Idempotent (IF NOT EXISTS / ADD COLUMN IF NOT EXISTS /
--            ON CONFLICT DO NOTHING). Never drops existing student data.
-- =====================================================================

-- 1. MASTER CATALOG: SUBJECTS & EXAMS
create table if not exists public.subjects (
  id text primary key check (id in ('quant', 'reasoning', 'english', 'ga', 'computer')),
  name text not null,
  short_name text not null,
  description text not null default '',
  display_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.subjects enable row level security;

drop policy if exists "Anyone can read subjects" on public.subjects;
create policy "Anyone can read subjects"
  on public.subjects for select using (true);

insert into public.subjects (id, name, short_name, description, display_order) values
  ('quant', 'Quantitative Aptitude', 'Quant', 'Arithmetic, speed math, quadratic, series & Data Interpretation.', 1),
  ('reasoning', 'Reasoning Ability', 'Reasoning', 'Puzzles, seating, syllogism, inequality, coding & logical reasoning.', 2),
  ('english', 'English Language', 'English', 'Grammar, RC, cloze test, para jumbles, fillers & vocabulary.', 3),
  ('ga', 'General & Banking Awareness', 'GA / Banking', 'Banking awareness, RBI, schemes, budget & current affairs.', 4),
  ('computer', 'Computer Awareness', 'Computer', 'Fundamentals, hardware, OS, MS Office, networking, security & DBMS.', 5)
on conflict (id) do nothing;

create table if not exists public.exams (
  id text primary key check (id in ('ibps-po', 'ibps-clerk', 'ibps-rrb-po', 'ibps-rrb-clerk', 'sbi-po', 'sbi-clerk')),
  short_name text not null,
  full_name text not null,
  conducting_body text not null,
  level text not null,
  official_url text,
  updated_at timestamptz not null default now()
);

alter table public.exams enable row level security;

drop policy if exists "Anyone can read exams" on public.exams;
create policy "Anyone can read exams"
  on public.exams for select using (true);

insert into public.exams (id, short_name, full_name, conducting_body, level, official_url) values
  ('ibps-po', 'IBPS PO', 'IBPS Probationary Officer / Management Trainee', 'IBPS', 'Officer (PO)', 'https://www.ibps.in/'),
  ('ibps-clerk', 'IBPS Clerk', 'IBPS Customer Service Associate (Clerk)', 'IBPS', 'Clerical', 'https://www.ibps.in/'),
  ('ibps-rrb-po', 'IBPS RRB PO', 'IBPS RRB Officer Scale-I', 'IBPS', 'Officer (Scale I)', 'https://www.ibps.in/'),
  ('ibps-rrb-clerk', 'IBPS RRB Clerk', 'IBPS RRB Office Assistant (Multipurpose)', 'IBPS', 'Clerical', 'https://www.ibps.in/'),
  ('sbi-po', 'SBI PO', 'State Bank of India Probationary Officer', 'SBI', 'Officer (PO)', 'https://sbi.co.in/web/careers'),
  ('sbi-clerk', 'SBI Clerk', 'SBI Junior Associate (Customer Support & Sales)', 'SBI', 'Clerical', 'https://sbi.co.in/web/careers')
on conflict (id) do nothing;

-- 2. PROFILES ENHANCEMENTS (Safe additive columns)
alter table public.profiles add column if not exists target_exams text[] not null default '{}';
alter table public.profiles add column if not exists xp integer not null default 0 check (xp >= 0);
alter table public.profiles add column if not exists weekly_xp integer not null default 0 check (weekly_xp >= 0);
alter table public.profiles add column if not exists weekly_reset_date date not null default current_date;
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

-- Ensure admins can write master catalog tables after is_admin() exists
drop policy if exists "Admins manage subjects" on public.subjects;
create policy "Admins manage subjects"
  on public.subjects for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins manage exams" on public.exams;
create policy "Admins manage exams"
  on public.exams for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. NORMALIZED TOPIC COMPLETIONS (with exact completion timestamps)
create table if not exists public.topic_completions (
  user_id uuid not null references public.profiles (id) on delete cascade,
  topic_id text not null references public.topics (id) on delete cascade,
  subject_id text not null references public.subjects (id),
  completed_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);

alter table public.topic_completions enable row level security;

drop policy if exists "Users manage own topic completions" on public.topic_completions;
create policy "Users manage own topic completions"
  on public.topic_completions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Admins view topic completions" on public.topic_completions;
create policy "Admins view topic completions"
  on public.topic_completions for select
  using (public.is_admin());

-- 4. USER PROGRESS ADDITIVE COLUMNS
alter table public.user_progress add column if not exists recent_topics jsonb not null default '[]'::jsonb;
alter table public.user_progress add column if not exists daily_plan_checks jsonb not null default '{}'::jsonb;
alter table public.user_progress add column if not exists reviewed_vocab_ids text[] not null default '{}';

-- 5. QUIZ & MOCK ATTEMPTS ADDITIVE COLUMNS
alter table public.quiz_attempts add column if not exists time_taken_seconds integer;
alter table public.quiz_attempts add column if not exists topic_breakdown jsonb not null default '[]'::jsonb;

alter table public.mock_attempts add column if not exists mock_title text;
alter table public.mock_attempts add column if not exists exam_name text;
alter table public.mock_attempts add column if not exists stage text;
alter table public.mock_attempts add column if not exists total_duration_seconds integer;

-- 6. GAMIFICATION: USER BADGES & XP AUDIT LOG
create table if not exists public.user_badges (
  user_id uuid not null references public.profiles (id) on delete cascade,
  badge_id text not null,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

alter table public.user_badges enable row level security;

drop policy if exists "Users manage own badges" on public.user_badges;
create policy "Users manage own badges"
  on public.user_badges for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.xp_events (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  event_type text not null,
  delta integer not null check (delta between -500 and 500),
  meta text not null default '',
  created_at timestamptz not null default now()
);

alter table public.xp_events enable row level security;

drop policy if exists "Users view own xp events" on public.xp_events;
create policy "Users view own xp events"
  on public.xp_events for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own xp events" on public.xp_events;
create policy "Users insert own xp events"
  on public.xp_events for insert
  with check (auth.uid() = user_id);

-- 7. CONTENT ADDITIVE COLUMNS & PERFORMANCE INDEXES
alter table public.questions add column if not exists pyq_year integer;
alter table public.questions add column if not exists exams text[] not null default '{}';
alter table public.questions add column if not exists last_updated date not null default current_date;

alter table public.mock_tests add column if not exists sectional_timing boolean not null default false;
alter table public.mock_tests add column if not exists last_updated date not null default current_date;

alter table public.youtube_resources add column if not exists last_updated date not null default current_date;

-- Indexes for fast filtering & analytics queries
create index if not exists idx_topics_subject on public.topics (subject_id);
create index if not exists idx_topics_slug on public.topics (slug);

create index if not exists idx_questions_subject on public.questions (subject_id);
create index if not exists idx_questions_topic on public.questions (topic_id);
create index if not exists idx_questions_source_year on public.questions (source, pyq_year);
create index if not exists idx_questions_difficulty on public.questions (difficulty);
create index if not exists idx_questions_exams_gin on public.questions using gin (exams);

create index if not exists idx_mock_tests_exam_stage on public.mock_tests (exam_id, stage);
create index if not exists idx_youtube_subject on public.youtube_resources (subject_id);
create index if not exists idx_current_affairs_cat on public.current_affairs (category, updated_at desc);

create index if not exists idx_topic_completions_user on public.topic_completions (user_id, completed_at desc);
create index if not exists idx_quiz_attempts_user_date on public.quiz_attempts (user_id, created_at desc);
create index if not exists idx_quiz_attempts_topic on public.quiz_attempts (user_id, topic_id);
create index if not exists idx_mock_attempts_user_date on public.mock_attempts (user_id, completed_at desc);
create index if not exists idx_wrong_questions_user_resolved on public.wrong_questions (user_id, resolved);
create index if not exists idx_revision_tasks_user_due on public.revision_tasks (user_id, completed, due_date);
create index if not exists idx_xp_events_user_date on public.xp_events (user_id, created_at desc);
create index if not exists idx_learning_history_user_date on public.learning_history (user_id, created_at desc);
