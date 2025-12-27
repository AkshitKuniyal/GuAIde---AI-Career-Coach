-- Create table for User Goals (Vision Board)
create table if not exists public.user_goals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) not null,
  title text not null,
  status text default 'pending',
  ai_suggestions jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.user_goals enable row level security;

-- Policy (matching the pattern in policies.sql for development)
create policy "Enable all access for goals" on public.user_goals for all using (true) with check (true);
