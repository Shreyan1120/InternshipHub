-- =========================================================================
-- InternShipHub — Complete Supabase / PostgreSQL Schema
-- File: supabase/schema.sql
--
-- Paste this entire file into Supabase Dashboard -> SQL Editor -> New Query
-- and click Run.
-- =========================================================================

create extension if not exists pgcrypto;

-- -------------------------------------------------------------------------
-- 1. STUDENT & ADMIN PROFILES (linked 1-to-1 to auth.users)
--    Passwords are managed exclusively by Supabase Auth (hashed safely).
-- -------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'admin')),
  full_name text not null default '',
  email text not null unique,
  college text not null default '',
  graduation_year text not null default '2028',
  skills text[] not null default '{}',
  bio text not null default '',
  github_url text not null default '',
  linkedin_url text not null default '',
  resume_path text not null default '',
  resume_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Admin role helper (SECURITY DEFINER avoids infinite RLS recursion)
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
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Auto-update updated_at column
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create a STUDENT profile when a user signs up (never grants admin)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_skills text;
  parsed_skills text[];
begin
  raw_skills := coalesce(new.raw_user_meta_data ->> 'skills', '');
  if trim(raw_skills) = '' then
    parsed_skills := '{}';
  else
    select coalesce(array_agg(trim(item)), '{}')
    into parsed_skills
    from unnest(string_to_array(raw_skills, ',')) as item
    where trim(item) <> '';
  end if;

  insert into public.profiles (
    id, role, full_name, email, college, graduation_year, skills, bio
  )
  values (
    new.id,
    'student',
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'college', ''),
    coalesce(new.raw_user_meta_data ->> 'graduation_year', '2028'),
    parsed_skills,
    coalesce(new.raw_user_meta_data ->> 'bio', '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent non-admin users from changing their own role
-- Allows existing admins OR trusted project owner in Supabase SQL Editor (no API JWT)
create or replace function public.prevent_role_change()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role then
    if public.is_admin() then
      return new;
    end if;

    if auth.uid() is null and current_user in ('postgres', 'supabase_admin') then
      return new;
    end if;

    raise exception 'Only admins can change user roles.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_profiles_prevent_role_change on public.profiles;
create trigger trg_profiles_prevent_role_change
  before update on public.profiles
  for each row execute function public.prevent_role_change();

-- -------------------------------------------------------------------------
-- 2. INTERNSHIP LISTINGS
-- -------------------------------------------------------------------------
create table if not exists public.internships (
  id uuid primary key default gen_random_uuid(),
  display_code text unique not null,
  title text not null,
  company text not null,
  category text not null,
  mode text not null check (mode in ('Remote', 'Hybrid', 'Onsite')),
  city text not null default 'Remote',
  stipend_value integer not null default 0 check (stipend_value >= 0),
  duration text not null default '4 Months',
  openings integer not null default 1 check (openings >= 1),
  deadline date,
  status text not null default 'Open' check (status in ('Open', 'Closed')),
  skills text[] not null default '{}',
  description text not null,
  responsibilities text[] not null default '{}',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_internships_updated_at on public.internships;
create trigger trg_internships_updated_at
  before update on public.internships
  for each row execute function public.set_updated_at();

create index if not exists idx_internships_status on public.internships(status);
create index if not exists idx_internships_category on public.internships(category);
create index if not exists idx_internships_mode on public.internships(mode);
create index if not exists idx_internships_deadline on public.internships(deadline);

-- -------------------------------------------------------------------------
-- 3. REGISTERED STUDENT APPLICATIONS (Registered students ONLY)
-- -------------------------------------------------------------------------
create table if not exists public.student_applications (
  id uuid primary key default gen_random_uuid(),
  internship_id uuid not null references public.internships(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  portfolio_url text not null default '',
  resume_path text not null default '',
  resume_name text not null default '',
  cover_note text not null check (char_length(trim(cover_note)) >= 20),
  status text not null default 'Applied'
    check (status in ('Applied', 'Shortlisted', 'Interview', 'Accepted', 'Rejected')),
  applied_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_student_app_once unique (internship_id, student_id)
);

drop trigger if exists trg_student_apps_updated_at on public.student_applications;
create trigger trg_student_apps_updated_at
  before update on public.student_applications
  for each row execute function public.set_updated_at();

create index if not exists idx_student_apps_student on public.student_applications(student_id);
create index if not exists idx_student_apps_internship on public.student_applications(internship_id);
create index if not exists idx_student_apps_status on public.student_applications(status);

-- -------------------------------------------------------------------------
-- 4. GUEST APPLICATIONS (Strictly separate table; resume OPTIONAL)
-- -------------------------------------------------------------------------
create table if not exists public.guest_applications (
  id uuid primary key default gen_random_uuid(),
  internship_id uuid not null references public.internships(id) on delete cascade,
  applicant_name text not null check (char_length(trim(applicant_name)) >= 2),
  applicant_email text not null check (applicant_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  college text not null check (char_length(trim(college)) >= 2),
  graduation_year text not null default '2028',
  portfolio_url text not null default '',
  resume_path text,
  resume_name text,
  cover_note text not null check (char_length(trim(cover_note)) >= 20),
  status text not null default 'Applied'
    check (status in ('Applied', 'Shortlisted', 'Interview', 'Accepted', 'Rejected')),
  applied_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists uq_guest_app_once_ci
  on public.guest_applications (internship_id, lower(applicant_email));

drop trigger if exists trg_guest_apps_updated_at on public.guest_applications;
create trigger trg_guest_apps_updated_at
  before update on public.guest_applications
  for each row execute function public.set_updated_at();

create index if not exists idx_guest_apps_internship on public.guest_applications(internship_id);
create index if not exists idx_guest_apps_status on public.guest_applications(status);

-- -------------------------------------------------------------------------
-- 5. SAVED INTERNSHIPS (Bookmarks for registered students ONLY)
-- -------------------------------------------------------------------------
create table if not exists public.saved_internships (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  internship_id uuid not null references public.internships(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint uq_saved_once unique (student_id, internship_id)
);

create index if not exists idx_saved_student on public.saved_internships(student_id);

-- =========================================================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================
alter table public.profiles enable row level security;
alter table public.internships enable row level security;
alter table public.student_applications enable row level security;
alter table public.guest_applications enable row level security;
alter table public.saved_internships enable row level security;

-- profiles
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- internships
drop policy if exists "internships_public_read" on public.internships;
create policy "internships_public_read"
  on public.internships for select
  using (true);

drop policy if exists "internships_admin_insert" on public.internships;
create policy "internships_admin_insert"
  on public.internships for insert
  with check (public.is_admin());

drop policy if exists "internships_admin_update" on public.internships;
create policy "internships_admin_update"
  on public.internships for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "internships_admin_delete" on public.internships;
create policy "internships_admin_delete"
  on public.internships for delete
  using (public.is_admin());

-- student_applications
drop policy if exists "student_apps_select_own_or_admin" on public.student_applications;
create policy "student_apps_select_own_or_admin"
  on public.student_applications for select
  using (student_id = auth.uid() or public.is_admin());

drop policy if exists "student_apps_insert_own" on public.student_applications;
create policy "student_apps_insert_own"
  on public.student_applications for insert
  with check (
    student_id = auth.uid()
    and status = 'Applied'
    and exists (
      select 1 from public.internships i
      where i.id = internship_id and i.status = 'Open'
    )
  );

drop policy if exists "student_apps_delete_own_or_admin" on public.student_applications;
create policy "student_apps_delete_own_or_admin"
  on public.student_applications for delete
  using (student_id = auth.uid() or public.is_admin());

drop policy if exists "student_apps_admin_update" on public.student_applications;
create policy "student_apps_admin_update"
  on public.student_applications for update
  using (public.is_admin())
  with check (public.is_admin());

-- guest_applications (guests can INSERT only; only admins can read/update/delete)
drop policy if exists "guest_apps_insert_public" on public.guest_applications;
create policy "guest_apps_insert_public"
  on public.guest_applications for insert
  with check (
    status = 'Applied'
    and exists (
      select 1 from public.internships i
      where i.id = internship_id and i.status = 'Open'
    )
  );

drop policy if exists "guest_apps_admin_select" on public.guest_applications;
create policy "guest_apps_admin_select"
  on public.guest_applications for select
  using (public.is_admin());

drop policy if exists "guest_apps_admin_update" on public.guest_applications;
create policy "guest_apps_admin_update"
  on public.guest_applications for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "guest_apps_admin_delete" on public.guest_applications;
create policy "guest_apps_admin_delete"
  on public.guest_applications for delete
  using (public.is_admin());

-- saved_internships
drop policy if exists "saved_select_own" on public.saved_internships;
create policy "saved_select_own"
  on public.saved_internships for select
  using (student_id = auth.uid() or public.is_admin());

drop policy if exists "saved_insert_own" on public.saved_internships;
create policy "saved_insert_own"
  on public.saved_internships for insert
  with check (student_id = auth.uid());

drop policy if exists "saved_delete_own" on public.saved_internships;
create policy "saved_delete_own"
  on public.saved_internships for delete
  using (student_id = auth.uid());

-- =========================================================================
-- 7. PRIVATE STORAGE BUCKET FOR PDF RESUMES (max 5 MB, PDF only)
-- =========================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resumes',
  'resumes',
  false,
  5242880,
  array['application/pdf']
)
on conflict (id) do nothing;

drop policy if exists "resumes_student_insert_own" on storage.objects;
create policy "resumes_student_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = 'students'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

drop policy if exists "resumes_student_select_own" on storage.objects;
create policy "resumes_student_select_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'resumes'
    and (
      public.is_admin()
      or (
        (storage.foldername(name))[1] = 'students'
        and (storage.foldername(name))[2] = auth.uid()::text
      )
    )
  );

drop policy if exists "resumes_student_update_own" on storage.objects;
create policy "resumes_student_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = 'students'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

drop policy if exists "resumes_student_delete_own" on storage.objects;
create policy "resumes_student_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = 'students'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

drop policy if exists "resumes_guest_insert_only" on storage.objects;
create policy "resumes_guest_insert_only"
  on storage.objects for insert
  to anon
  with check (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = 'guests'
  );

-- =========================================================================
-- 8. STARTER INTERNSHIPS (matches existing 10 listings; safe to re-run)
-- =========================================================================
insert into public.internships (
  display_code, title, company, category, mode, city,
  stipend_value, duration, openings, deadline, status,
  skills, description, responsibilities
)
values
  (
    '01', 'Frontend Engineering Intern', 'Kala Labs', 'Engineering', 'Remote', 'Remote',
    28000, '6 Months', 3, '2027-01-18', 'Open',
    array['React', 'CSS', 'JavaScript', 'Git'],
    'Craft fast, editorial-quality web interfaces alongside senior product engineers. Ideal for second- and third-year students who care deeply about layout precision, responsive design, and accessibility.',
    array['Build reusable React components from Figma design specs.', 'Polish responsive layouts across desktop, tablet, and mobile viewports.', 'Collaborate in GitHub pull requests with clear documentation.']
  ),
  (
    '02', 'Product Design (UI/UX) Intern', 'Solstice Studio', 'Design', 'Hybrid', 'Bengaluru',
    24000, '4 Months', 2, '2027-01-25', 'Open',
    array['Figma', 'Typography', 'Design Systems', 'Prototyping'],
    'Shape design systems, micro-interactions, and responsive prototypes for early-stage consumer and fintech startups across India.',
    array['Audit existing user flows and propose crisp visual simplifications.', 'Maintain reusable Figma components and typography tokens.', 'Present weekly design critiques with founders and engineers.']
  ),
  (
    '03', 'Applied ML & Data Intern', 'Northstar AI', 'Data & AI', 'Remote', 'Remote',
    35000, '6 Months', 2, '2027-01-30', 'Open',
    array['Python', 'SQL', 'Pandas', 'Evaluation'],
    'Work on retrieval pipelines, data cleaning, and lightweight evaluation dashboards helping startups measure real product outcomes.',
    array['Curate benchmark datasets and track evaluation metrics weekly.', 'Write clean Python notebooks and reproducible SQL queries.', 'Partner with engineers to ship data quality improvements.']
  ),
  (
    '04', 'Full-Stack Web Intern', 'VelvetPay', 'Engineering', 'Onsite', 'Hyderabad',
    30000, '5 Months', 4, '2027-02-12', 'Open',
    array['React', 'PostgreSQL', 'Supabase', 'REST APIs'],
    'Own end-to-end features across React screens and PostgreSQL schemas with direct mentorship from founding engineers.',
    array['Build student-facing dashboard screens and form validation flows.', 'Design normalized database queries and Row Level Security rules.', 'Ship features behind clean staging tests every sprint.']
  ),
  (
    '05', 'Associate Product Intern', 'Arcway Health', 'Product', 'Hybrid', 'Pune',
    20000, '3 Months', 1, '2027-02-05', 'Open',
    array['User Research', 'Analytics', 'Wireframing', 'SQL'],
    'Interview users, write concise feature specs, and partner with engineering and design to ship measurable improvements every sprint.',
    array['Synthesize user interview notes into prioritized problem statements.', 'Draft crisp PRDs and low-fidelity wireframes for upcoming releases.', 'Track activation and retention funnels post-launch.']
  ),
  (
    '06', 'Growth & Brand Content Intern', 'Marigold Commerce', 'Marketing', 'Hybrid', 'Mumbai',
    18000, '4 Months', 2, '2027-02-15', 'Open',
    array['Copywriting', 'Social Strategy', 'SEO', 'Storytelling'],
    'Build editorial launch campaigns, product storytelling assets, and crisp landing-page narratives for modern D2C brands.',
    array['Write concise editorial copy for launches and newsletters.', 'Analyze campaign conversion data and run headline experiments.', 'Coordinate creator partnerships and social calendars.']
  ),
  (
    '07', 'Cloud & Backend Intern', 'Monolith Grid', 'Engineering', 'Remote', 'Remote',
    32000, '6 Months', 2, '2027-02-20', 'Open',
    array['Node.js', 'PostgreSQL', 'Docker', 'APIs'],
    'Help scale internal developer tooling, API observability pipelines, and reliable background jobs serving thousands of requests.',
    array['Develop REST endpoints with clear validation and error handling.', 'Write automated unit tests for critical business logic.', 'Monitor query latency and propose practical indexes.']
  ),
  (
    '08', 'Security Analyst Intern', 'CipherLeaf', 'Cybersecurity', 'Hybrid', 'Delhi NCR',
    26000, '4 Months', 1, '2027-02-28', 'Open',
    array['OWASP', 'Networking', 'Linux', 'Python'],
    'Assist the application security team with vulnerability triage, web app checklists, and secure coding reviews across startup products.',
    array['Run structured OWASP Top 10 reviews on staging web apps.', 'Document reproduction steps and remediation recommendations.', 'Automate basic dependency hygiene checks.']
  ),
  (
    '09', 'Motion & Brand Design Intern', 'Kala Studio', 'Design', 'Onsite', 'Mumbai',
    22000, '3 Months', 1, '2027-03-04', 'Open',
    array['After Effects', 'Figma', 'Editorial Layout', 'Branding'],
    'Translate print-inspired typography and botanical brand systems into crisp web animations and campaign reels.',
    array['Storyboard short product launch teasers and kinetic type clips.', 'Create web-friendly Lottie and CSS motion prototypes.', 'Support art direction on quarterly brand campaigns.']
  ),
  (
    '10', 'Business Analytics Intern', 'Looma Freight', 'Data & AI', 'Hybrid', 'Bengaluru',
    25000, '5 Months', 2, '2026-12-10', 'Closed',
    array['SQL', 'Excel', 'Tableau', 'Forecasting'],
    'Partner with operations leaders to turn logistics datasets into actionable route-efficiency insights and executive summaries.',
    array['Build weekly KPI trackers for regional operations teams.', 'Clean raw shipment logs and validate reporting anomalies.', 'Present concise trend summaries every Friday.']
  )
on conflict (display_code) do nothing;

-- =========================================================================
-- PROMOTE YOUR FIRST ADMIN (run AFTER registering once on your website):
--
--   update public.profiles
--   set role = 'admin'
--   where lower(email) = 'your-admin-email@example.com';
-- =========================================================================
