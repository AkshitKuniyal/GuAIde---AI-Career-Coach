-- Enable RLS on all tables (Best practice to be explicit)
alter table public.users enable row level security;
alter table public.career_profiles enable row level security;
alter table public.resume_analyses enable row level security;
alter table public.mock_attempts enable row level security;
alter table public.skill_progress enable row level security;

-- Create generic "allow all" policies for this stage of development (since we rely on Supabase Anon Key)
-- In a production app, we would sync Clerk JWTs with Supabase RLS, but for this Hackathon/MVP, valid usage of Anon Key is sufficient if we don't block it.

create policy "Enable all access for users" on public.users for all using (true) with check (true);
create policy "Enable all access for profiles" on public.career_profiles for all using (true) with check (true);
create policy "Enable all access for resumes" on public.resume_analyses for all using (true) with check (true);
create policy "Enable all access for mocks" on public.mock_attempts for all using (true) with check (true);
create policy "Enable all access for skills" on public.skill_progress for all using (true) with check (true);
