-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- USERS TABLE (Synced with Clerk)
create table if not exists public.users (
  id uuid primary key default uuid_generate_v4(),
  clerk_id text unique not null,
  email text not null,
  full_name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- CAREER PROFILES
create table if not exists public.career_profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade not null,
  career_goal text,
  experience_level text, -- 'Entry', 'Mid', 'Senior'
  availability text, -- '5h/week', etc.
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RESUME ANALYSES
create table if not exists public.resume_analyses (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade not null,
  original_text text,
  resume_score integer,
  suggestions jsonb, -- Array of suggestion objects
  missing_skills text[],
  ats_compatibility_score integer,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- MOCK ATTEMPTS
create table if not exists public.mock_attempts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade not null,
  career_track text,
  questions jsonb, -- Array of generated questions
  user_answers jsonb, -- User responses
  overall_score integer,
  feedback jsonb, -- Detailed feedback per question
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- SKILL PROGRESS
create table if not exists public.skill_progress (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade not null,
  skill_name text not null,
  proficiency_level integer default 0, -- 0 to 100
  last_practiced_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Indexes for performance (IF NOT EXISTS is not standard for generic create index in all postgres versions easily without a simplified block, but we can wrap in do blocks or just ignore errors. 
-- However, standard simple approach: CREATE INDEX IF NOT EXISTS is supported in Postgres 9.5+)

create index if not exists idx_users_clerk_id on public.users(clerk_id);
create index if not exists idx_profiles_user_id on public.career_profiles(user_id);
create index if not exists idx_resume_user_id on public.resume_analyses(user_id);
create index if not exists idx_mock_user_id on public.mock_attempts(user_id);
