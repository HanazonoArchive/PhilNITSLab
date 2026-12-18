-- Supabase Database Schema Initialization for PhilNITS Lab
-- Path: supabase/migrations/20260721_init.sql

-- 1. Create Profiles Table (extends Supabase Auth Users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  avatar_url text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create Submissions Table (stores exam results)
create table if not exists public.submissions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles on delete cascade not null,
  exam_id text not null,
  score numeric(5, 2) not null,
  correct_count integer not null,
  wrong_count integer not null,
  total_questions integer not null,
  time_taken integer not null, -- in seconds
  answers jsonb not null default '[]'::jsonb, -- array of UserAnswer objects
  topic_breakdown jsonb not null default '{}'::jsonb, -- mapping: { TopicName: { correct: X, total: Y } }
  completed_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS (Row Level Security) on tables
alter table public.profiles enable row level security;
alter table public.submissions enable row level security;

-- 3. Indexes for Submissions Performance (Eliminate Full Table Seq Scans)
create index if not exists idx_submissions_user_id on public.submissions(user_id);
create index if not exists idx_submissions_exam_id on public.submissions(exam_id);
create index if not exists idx_submissions_completed_at on public.submissions(completed_at desc);

-- RLS Policies for Profiles (Owner Only)
drop policy if exists "Allow authenticated users to read profiles" on public.profiles;
drop policy if exists "Allow individual users to read their own profile" on public.profiles;
create policy "Allow individual users to read their own profile" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "Allow individual users to update their own profile" on public.profiles;
create policy "Allow individual users to update their own profile" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id);

-- 4. RLS Policies for Submissions
drop policy if exists "Allow individual users to read their own submissions" on public.submissions;
create policy "Allow individual users to read their own submissions" on public.submissions
  for select using (auth.uid() = user_id);

drop policy if exists "Allow individual users to create their own submissions" on public.submissions;
create policy "Allow individual users to create their own submissions" on public.submissions
  for insert with check (auth.uid() = user_id);

drop policy if exists "Allow individual users to update their own submissions" on public.submissions;
create policy "Allow individual users to update their own submissions" on public.submissions
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Allow individual users to delete their own submissions" on public.submissions;
create policy "Allow individual users to delete their own submissions" on public.submissions
  for delete using (auth.uid() = user_id);

-- 5. Auto Profile Trigger Setup (Hardened Security Definer with search_path)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', new.email),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'avatar')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Drop trigger if it exists and recreate
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

