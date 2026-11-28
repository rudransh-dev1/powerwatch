-- ============================================================
-- PowerWatch — Complete Supabase Database Schema
-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================

-- 1. Citizen Profiles
create table if not exists public.citizen_profiles (
  id uuid default gen_random_uuid() primary key,
  auth_user_id uuid references auth.users(id) on delete set null,
  name text not null,
  email text unique not null,
  area text not null,
  location text not null,
  location_type text not null default 'city' check (location_type in ('city', 'village')),
  points integer not null default 0,
  liked_complaint_ids text[] not null default '{}',
  status text not null default 'active' check (status in ('active', 'flagged', 'banned')),
  created_at timestamptz not null default now()
);

-- 2. Electricity Department Accounts (ID Certificate + Admin Approval)
create table if not exists public.department_accounts (
  id uuid default gen_random_uuid() primary key,
  full_name text not null,
  department_name text not null,
  area text not null,
  zone text not null,
  email text unique not null,
  password_hash text not null,
  certificate_name text not null,
  certificate_url text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  warnings_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Power Outage Complaints
create table if not exists public.complaints (
  id text primary key,
  title text not null,
  description text not null,
  category text not null,
  severity text not null check (severity in ('critical', 'moderate', 'minor')),
  status text not null default 'pending' check (status in ('pending', 'acknowledged', 'in_progress', 'resolved', 'escalated')),
  location_type text not null default 'city' check (location_type in ('city', 'village')),
  area text not null,
  location text not null,
  reporter_name text not null,
  reporter_email text not null,
  assigned_dept_name text,
  assigned_officer_name text,
  assigned_officer_email text,
  affected_count integer not null default 1,
  sla_deadline timestamptz not null,
  photo_url text,
  resolution_photo_url text,
  timeline jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Official Warnings from PowerWatch HQ Admin -> Department Officers
create table if not exists public.officer_warnings (
  id text primary key,
  complaint_id text not null references public.complaints(id) on delete cascade,
  complaint_title text not null,
  area text not null,
  officer_email text not null,
  officer_name text not null,
  department_name text not null,
  message text not null,
  sent_by text not null default 'PowerWatch HQ Admin (Rudransh)',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 5. Citizen Reward Transactions (Credited only after resolution)
create table if not exists public.reward_transactions (
  id text primary key,
  user_email text not null,
  user_name text not null,
  action text not null,
  points integer not null,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================
alter table public.citizen_profiles enable row level security;
alter table public.department_accounts enable row level security;
alter table public.complaints enable row level security;
alter table public.officer_warnings enable row level security;
alter table public.reward_transactions enable row level security;

-- Prototype-friendly policies so Web + Android SDK can read/write seamlessly
create policy "Allow all citizen_profiles" on public.citizen_profiles for all using (true) with check (true);
create policy "Allow all department_accounts" on public.department_accounts for all using (true) with check (true);
create policy "Allow all complaints" on public.complaints for all using (true) with check (true);
create policy "Allow all officer_warnings" on public.officer_warnings for all using (true) with check (true);
create policy "Allow all reward_transactions" on public.reward_transactions for all using (true) with check (true);

-- ============================================================
-- Enable Realtime Cross-Portal Sync
-- ============================================================
alter publication supabase_realtime add table public.complaints;
alter publication supabase_realtime add table public.department_accounts;
alter publication supabase_realtime add table public.officer_warnings;
alter publication supabase_realtime add table public.citizen_profiles;

-- ============================================================
-- Storage Buckets (Outage Photos + Department ID Certificates)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('outage-photos', 'outage-photos', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('dept-certificates', 'dept-certificates', true)
on conflict (id) do nothing;

create policy "Public read outage-photos" on storage.objects for select using (bucket_id = 'outage-photos');
create policy "Public upload outage-photos" on storage.objects for insert with check (bucket_id = 'outage-photos');
create policy "Public read dept-certificates" on storage.objects for select using (bucket_id = 'dept-certificates');
create policy "Public upload dept-certificates" on storage.objects for insert with check (bucket_id = 'dept-certificates');
