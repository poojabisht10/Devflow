-- ═══════════════════════════════════════════════════════════════════════════════
-- DevFlow — Supabase Database Schema
-- Run this entire file in: Supabase Dashboard → SQL Editor → New Query → Run
-- ═══════════════════════════════════════════════════════════════════════════════


-- ── 1. CODING PROFILES ───────────────────────────────────────────────────────
create table if not exists coding_profiles (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  platform    text not null,
  url         text not null default '',
  handle      text default '',
  created_at  timestamptz default now()
);

-- ── 2. TODOS ─────────────────────────────────────────────────────────────────
create table if not exists todos (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  text        text not null,
  priority    text not null default 'Medium',
  tag         text default '',
  note        text default '',
  done        boolean not null default false,
  date        date not null default current_date,
  created_at  timestamptz default now()
);

-- ── 3. NOTES ─────────────────────────────────────────────────────────────────
create table if not exists notes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  title       text not null default 'Untitled Note',
  content     text not null default '',
  tags        text[] not null default '{}',
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Auto-update updated_at on notes
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists notes_updated_at on notes;
create trigger notes_updated_at
  before update on notes
  for each row execute function update_updated_at();

-- ── 4. QUESTIONS ─────────────────────────────────────────────────────────────
create table if not exists questions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  title       text not null,
  platform    text not null default 'LeetCode',
  difficulty  text not null default 'Medium',
  topic       text default '',
  link        text default '',
  status      text not null default 'Solved',
  notes       text default '',
  date        date not null default current_date,
  created_at  timestamptz default now()
);

-- ── 5. GOALS ─────────────────────────────────────────────────────────────────
create table if not exists goals (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  title       text not null,
  category    text not null default 'DSA',
  target      integer not null default 100,
  current     integer not null default 0,
  unit        text default '',
  deadline    date,
  description text default '',
  created_at  timestamptz default now()
);

-- ── 6. JOB APPLICATIONS ──────────────────────────────────────────────────────
create table if not exists job_applications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  company     text not null,
  role        text not null,
  status      text not null default 'Applied',
  type        text not null default 'Full-time',
  location    text default '',
  link        text default '',
  notes       text default '',
  date        date not null default current_date,
  created_at  timestamptz default now()
);

-- ── 7. INTERVIEW PREP ────────────────────────────────────────────────────────
create table if not exists prep_questions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  topic       text default '',
  question    text not null,
  answer      text default '',
  difficulty  text not null default 'Medium',
  tags        text[] not null default '{}',
  starred     boolean not null default false,
  created_at  timestamptz default now()
);

-- ── 8. FOCUS SESSIONS ────────────────────────────────────────────────────────
create table if not exists focus_sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  label       text default 'Work Session',
  duration    integer not null default 25,
  type        text default 'pomodoro',
  date        date not null default current_date,
  created_at  timestamptz default now()
);

-- ── 9. STREAK ────────────────────────────────────────────────────────────────
create table if not exists streak (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid references auth.users(id) on delete cascade not null unique,
  current_streak    integer not null default 0,
  longest_streak    integer not null default 0,
  last_active_date  date,
  active_dates      text[] not null default '{}'
);


-- ═══════════════════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY (RLS)
-- Each user can only read/write their own rows. Critical for security.
-- ═══════════════════════════════════════════════════════════════════════════════

alter table coding_profiles   enable row level security;
alter table todos              enable row level security;
alter table notes              enable row level security;
alter table questions          enable row level security;
alter table goals              enable row level security;
alter table job_applications   enable row level security;
alter table prep_questions     enable row level security;
alter table focus_sessions     enable row level security;
alter table streak             enable row level security;

-- Policy template: users own their rows
create policy "own coding_profiles"   on coding_profiles   for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own todos"             on todos             for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own notes"             on notes             for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own questions"         on questions         for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own goals"             on goals             for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own job_applications"  on job_applications  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own prep_questions"    on prep_questions    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own focus_sessions"    on focus_sessions    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own streak"            on streak            for all using (auth.uid() = user_id) with check (auth.uid() = user_id);


-- ═══════════════════════════════════════════════════════════════════════════════
-- PERFORMANCE INDEXES
-- ═══════════════════════════════════════════════════════════════════════════════

create index if not exists idx_todos_user_date      on todos(user_id, date);
create index if not exists idx_questions_user_date  on questions(user_id, date);
create index if not exists idx_sessions_user_date   on focus_sessions(user_id, date);
create index if not exists idx_streak_user          on streak(user_id);
