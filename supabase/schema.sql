-- BANKPREP by Pankaj Bora — Hardened Supabase Schema (PostgreSQL + RLS)
-- Run this in your Supabase SQL Editor to enable secure cloud auth & sync.
-- Security rules:
--   1. Only expose VITE_SUPABASE_ANON_KEY in frontend code (NEVER service_role).
--   2. Authorization ALWAYS checks public.profiles.role via public.is_admin() — NEVER user_metadata.role.
--   3. Students cannot escalate their own role or read/modify another student's private data.

-- =====================================================
-- 1. PROFILES (extends auth.users)
-- =====================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'student' check (role in ('student', 'admin')),
  target_exam text not null default 'ibps-po',
  xp integer not null default 0 check (xp >= 0),
  weekly_xp integer not null default 0 check (weekly_xp >= 0),
  study_streak integer not null default 0 check (study_streak >= 0),
  last_study_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- SECURITY DEFINER helper avoids RLS recursion and guarantees role checks read server state.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- Auto-create profile row on signup — ALWAYS forces role = 'student' regardless of user_metadata!
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role, target_exam)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    'student',
    coalesce(nullif(new.raw_user_meta_data ->> 'target_exam', ''), 'ibps-po')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles for select
  using (public.is_admin());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select role from public.profiles where id = auth.uid())
  );

drop policy if exists "Admins can update any profile" on public.profiles;
create policy "Admins can update any profile"
  on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

-- =====================================================
-- 2. SYLLABUS TOPICS (Public Read, Admin Write Only)
-- =====================================================
create table if not exists public.topics (
  id text primary key,
  subject_id text not null check (subject_id in ('quant', 'reasoning', 'english', 'ga', 'computer')),
  title text not null,
  slug text not null unique,
  description text not null,
  weightage text not null default 'Medium',
  estimated_hours numeric not null default 4,
  exams text[] not null default '{}',
  content_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.topics enable row level security;

drop policy if exists "Anyone can read topics" on public.topics;
create policy "Anyone can read topics"
  on public.topics for select
  using (true);

drop policy if exists "Admins can manage topics" on public.topics;
create policy "Admins can manage topics"
  on public.topics for all
  using (public.is_admin())
  with check (public.is_admin());

-- =====================================================
-- 3. PRACTICE QUESTIONS & VERIFIED PYQs (Public Read, Admin Write Only)
-- =====================================================
create table if not exists public.questions (
  id text primary key,
  subject_id text not null check (subject_id in ('quant', 'reasoning', 'english', 'ga', 'computer')),
  topic_id text references public.topics (id) on delete set null,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  source text not null default 'Original Practice' check (source in ('Original Practice', 'Verified PYQ', 'Concept Template')),
  pyq_label text,
  pyq_year integer,
  exams text[] not null default '{}',
  question text not null,
  options jsonb not null,
  correct_index integer not null check (correct_index between 0 and 3),
  explanation text not null,
  shortcut text,
  last_updated date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.questions enable row level security;

drop policy if exists "Anyone can read questions" on public.questions;
create policy "Anyone can read questions"
  on public.questions for select
  using (true);

drop policy if exists "Admins can manage questions" on public.questions;
create policy "Admins can manage questions"
  on public.questions for all
  using (public.is_admin())
  with check (public.is_admin());

-- =====================================================
-- 4. MOCK TESTS (Public Read, Admin Write Only)
-- =====================================================
create table if not exists public.mock_tests (
  id text primary key,
  exam_id text not null,
  stage text not null check (stage in ('Prelims', 'Mains')),
  title text not null,
  description text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  sectional_timing boolean not null default false,
  marks_per_correct numeric not null default 1,
  negative_mark numeric not null default 0.25,
  difficulty text not null default 'Medium',
  sections jsonb not null default '[]'::jsonb,
  question_ids text[] not null default '{}',
  last_updated date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.mock_tests enable row level security;

drop policy if exists "Anyone can read mock tests" on public.mock_tests;
create policy "Anyone can read mock tests"
  on public.mock_tests for select
  using (true);

drop policy if exists "Admins can manage mock tests" on public.mock_tests;
create policy "Admins can manage mock tests"
  on public.mock_tests for all
  using (public.is_admin())
  with check (public.is_admin());

-- =====================================================
-- 5. YOUTUBE RESOURCES (Public Read, Admin Write Only)
-- =====================================================
create table if not exists public.youtube_resources (
  id text primary key,
  title text not null,
  channel text not null,
  subject_id text not null,
  topic_slug text,
  resource_type text not null,
  url text not null,
  description text not null,
  language text not null default 'Bilingual',
  last_updated date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.youtube_resources enable row level security;

drop policy if exists "Anyone can read youtube resources" on public.youtube_resources;
create policy "Anyone can read youtube resources"
  on public.youtube_resources for select
  using (true);

drop policy if exists "Admins can manage youtube resources" on public.youtube_resources;
create policy "Admins can manage youtube resources"
  on public.youtube_resources for all
  using (public.is_admin())
  with check (public.is_admin());

-- =====================================================
-- 6. CURRENT AFFAIRS (Public Read, Admin Write Only)
-- =====================================================
create table if not exists public.current_affairs (
  id text primary key,
  title text not null,
  category text not null,
  edition_label text not null,
  summary text not null,
  key_takeaways text[] not null default '{}',
  exam_relevance text not null,
  source_note text not null,
  updated_at timestamptz not null default now()
);

alter table public.current_affairs enable row level security;

drop policy if exists "Anyone can read current affairs" on public.current_affairs;
create policy "Anyone can read current affairs"
  on public.current_affairs for select
  using (true);

drop policy if exists "Admins can manage current affairs" on public.current_affairs;
create policy "Admins can manage current affairs"
  on public.current_affairs for all
  using (public.is_admin())
  with check (public.is_admin());

-- =====================================================
-- 7. EXAM SCHEDULES & PDF LIBRARY (Public Read, Admin Write Only)
-- =====================================================
create table if not exists public.exam_schedules (
  exam_id text primary key,
  exam_name text not null,
  stage_label text not null,
  target_date date not null,
  application_status text not null,
  admit_card_status text not null,
  notification_url text not null,
  source_note text not null,
  last_updated timestamptz not null default now()
);

alter table public.exam_schedules enable row level security;

drop policy if exists "Anyone can read exam schedules" on public.exam_schedules;
create policy "Anyone can read exam schedules"
  on public.exam_schedules for select
  using (true);

drop policy if exists "Admins manage exam schedules" on public.exam_schedules;
create policy "Admins manage exam schedules"
  on public.exam_schedules for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.pdf_resources (
  id text primary key,
  title text not null,
  subject_id text not null,
  category text not null,
  description text not null,
  pages_label text not null default 'Study Pack',
  external_url text,
  sections_json jsonb not null default '[]'::jsonb,
  source_note text not null,
  last_updated timestamptz not null default now()
);

alter table public.pdf_resources enable row level security;

drop policy if exists "Anyone can read pdf resources" on public.pdf_resources;
create policy "Anyone can read pdf resources"
  on public.pdf_resources for select
  using (true);

drop policy if exists "Admins manage pdf resources" on public.pdf_resources;
create policy "Admins manage pdf resources"
  on public.pdf_resources for all
  using (public.is_admin())
  with check (public.is_admin());

-- =====================================================
-- 8. PRIVATE STUDENT DATA (Strict Per-User RLS)
-- =====================================================
create table if not exists public.user_progress (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  completed_topics text[] not null default '{}',
  bookmarked_questions text[] not null default '{}',
  roadmap_checks jsonb not null default '{}'::jsonb,
  recent_topics jsonb not null default '[]'::jsonb,
  daily_plan_checks jsonb not null default '{}'::jsonb,
  reviewed_vocab_ids text[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.user_progress enable row level security;

drop policy if exists "Users manage own progress" on public.user_progress;
create policy "Users manage own progress"
  on public.user_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Admins can view progress" on public.user_progress;
create policy "Admins can view progress"
  on public.user_progress for select
  using (public.is_admin());

create table if not exists public.mock_attempts (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  mock_id text not null references public.mock_tests (id) on delete cascade,
  score numeric not null,
  max_score numeric not null,
  correct integer not null,
  wrong integer not null,
  unattempted integer not null,
  accuracy numeric not null,
  time_taken_seconds integer not null,
  avg_time_per_question numeric,
  answers jsonb not null default '{}'::jsonb,
  question_times jsonb not null default '{}'::jsonb,
  marked_for_review text[] not null default '{}',
  section_breakdown jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default now()
);

alter table public.mock_attempts enable row level security;

drop policy if exists "Users manage own mock attempts" on public.mock_attempts;
create policy "Users manage own mock attempts"
  on public.mock_attempts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.quiz_attempts (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  mode text not null,
  label text not null,
  subject_id text,
  topic_id text,
  total integer not null,
  correct integer not null,
  wrong integer not null,
  accuracy numeric not null,
  avg_seconds numeric,
  created_at timestamptz not null default now()
);

alter table public.quiz_attempts enable row level security;

drop policy if exists "Users manage own quiz attempts" on public.quiz_attempts;
create policy "Users manage own quiz attempts"
  on public.quiz_attempts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.wrong_questions (
  user_id uuid not null references public.profiles (id) on delete cascade,
  question_id text not null references public.questions (id) on delete cascade,
  wrong_count integer not null default 1,
  resolved boolean not null default false,
  note text,
  last_wrong_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

alter table public.wrong_questions enable row level security;

drop policy if exists "Users manage own wrong questions" on public.wrong_questions;
create policy "Users manage own wrong questions"
  on public.wrong_questions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.revision_tasks (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  topic_id text references public.topics (id) on delete set null,
  title text not null,
  subject_id text not null,
  interval_days integer not null check (interval_days in (1, 3, 7)),
  due_date date not null,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.revision_tasks enable row level security;

drop policy if exists "Users manage own revision tasks" on public.revision_tasks;
create policy "Users manage own revision tasks"
  on public.revision_tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.learning_history (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null,
  title text not null,
  meta text not null,
  created_at timestamptz not null default now()
);

alter table public.learning_history enable row level security;

drop policy if exists "Users manage own history" on public.learning_history;
create policy "Users manage own history"
  on public.learning_history for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- =====================================================
-- PHASE 2 NOTE:
-- Run supabase/migrations/20261225000001_phase2_complete_schema.sql
-- after this schema to add normalized subjects, exams, topic_completions,
-- user_badges, xp_events, additional columns, and performance indexes.
-- =====================================================
