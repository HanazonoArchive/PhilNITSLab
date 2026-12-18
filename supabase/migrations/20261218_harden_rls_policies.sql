-- Tighten Row Level Security policies for profiles and submissions
-- Path: supabase/migrations/20261218_harden_rls_policies.sql

alter table public.profiles enable row level security;
alter table public.submissions enable row level security;

-- Restrict profile reads to the profile owner (prevents cross-user exposure of full_name/fallback email)
drop policy if exists "Allow authenticated users to read profiles" on public.profiles;
drop policy if exists "Allow individual users to read their own profile" on public.profiles;
create policy "Allow individual users to read their own profile" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "Allow individual users to update their own profile" on public.profiles;
create policy "Allow individual users to update their own profile" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id);

-- Ensure submissions support owner-scoped update (needed when grading pending OMR attempts)
drop policy if exists "Allow individual users to update their own submissions" on public.submissions;
create policy "Allow individual users to update their own submissions" on public.submissions
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
