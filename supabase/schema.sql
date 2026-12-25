-- BANKPREP Supabase Schema (PostgreSQL + Row Level Security)
-- Run this in your Supabase SQL Editor to enable full cloud sync.
-- Security rule: Enable RLS on every table and only expose VITE_SUPABASE_ANON_KEY in frontend code.

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'student' check (role in ('student', 'admin')),
  target_exam text not null default 'ibps-po',
  study_streak integer not null default 0,
  last_study_date date,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- 2. Syllabus Topics (Admin managed, public read)
create table if not exists public.topics (
  id text primary key,
  subject_id text not null check (subject_id in ('quant', 'reasoning', 'english', 'ga', 'computer')),
  title text not null,
  slug text not null unique,
  description text not null,
  weightage text not null default 'Medium',
  estimated_hours integer not null default 4,
  exams text[] not null default '{}',
  content_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.topics enable row level security;

create policy "Anyone can read topics"
  on public.topics for select
  using (true);

create policy "Admins can manage topics"
  on public.topics for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- 3. Practice Questions
create table if not exists public.questions (
  id text primary key,
  subject_id text not null,
  topic_id text references public.topics (id) on delete set null,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  source text not null default 'Original Practice',
  pyq_label text,
  question text not null,
  options jsonb not null,
  correct_index integer not null check (correct_index between 0 and 3),
  explanation text not null,
  shortcut text,
  created_at timestamptz not null default now()
);

alter table public.questions enable row level security;

create policy "Anyone can read questions"
  on public.questions for select
  using (true);

create policy "Admins can manage questions"
  on public.questions for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- 4. Mock Tests
create table if not exists public.mock_tests (
  id text primary key,
  exam_id text not null,
  stage text not null check (stage in ('Prelims', 'Mains')),
  title text not null,
  description text not null,
  duration_minutes integer not null,
  marks_per_correct numeric not null default 1,
  negative_mark numeric not null default 0.25,
  difficulty text not null default 'Medium',
  sections jsonb not null default '[]'::jsonb,
  question_ids text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.mock_tests enable row level security;

create policy "Anyone can read mock tests"
  on public.mock_tests for select
  using (true);

create policy "Admins can manage mock tests"
  on public.mock_tests for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- 5. YouTube Learning Resources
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
  created_at timestamptz not null default now()
);

alter table public.youtube_resources enable row level security;

create policy "Anyone can read youtube resources"
  on public.youtube_resources for select
  using (true);

create policy "Admins can manage youtube resources"
  on public.youtube_resources for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- 6. Current Affairs Articles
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

create policy "Anyone can read current affairs"
  on public.current_affairs for select
  using (true);

create policy "Admins can manage current affairs"
  on public.current_affairs for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- 7. Student Progress (per-user RLS)
create table if not exists public.user_progress (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  completed_topics text[] not null default '{}',
  bookmarked_questions text[] not null default '{}',
  roadmap_checks jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_progress enable row level security;

create policy "Users manage own progress"
  on public.user_progress for all
  using (auth.uid() = user_id);

-- 8. Quiz & Mock Attempts (per-user RLS)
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
  answers jsonb not null default '{}'::jsonb,
  completed_at timestamptz not null default now()
);

alter table public.mock_attempts enable row level security;

create policy "Users manage own mock attempts"
  on public.mock_attempts for all
  using (auth.uid() = user_id);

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
  created_at timestamptz not null default now()
);

alter table public.quiz_attempts enable row level security;

create policy "Users manage own quiz attempts"
  on public.quiz_attempts for all
  using (auth.uid() = user_id);

-- =====================================================
-- UPGRADE TABLES: Exam Schedules, PDF Library, Wrong Qs, Revision, XP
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

create policy "Anyone can read exam schedules"
  on public.exam_schedules for select using (true);

create policy "Admins manage exam schedules"
  on public.exam_schedules for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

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

create policy "Anyone can read pdf resources"
  on public.pdf_resources for select using (true);

create policy "Admins manage pdf resources"
  on public.pdf_resources for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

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

create policy "Users manage own wrong questions"
  on public.wrong_questions for all using (auth.uid() = user_id);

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

create policy "Users manage own revision tasks"
  on public.revision_tasks for all using (auth.uid() = user_id);
