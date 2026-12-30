-- 1. Profil des étudiants (lié à auth.users de Supabase)
create table if not exists public.student_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  matricule text,
  bloc text not null default 'Bloc 1' check (bloc in ('Bloc 1', 'Bloc 2', 'Bloc 3')),
  created_at timestamptz not null default now()
);

-- 2. Cours sélectionnés par l'étudiant (PAE)
create table if not exists public.student_courses (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  course_id text not null,
  bloc text not null,
  created_at timestamptz not null default now(),
  unique (student_id, course_id)
);

-- 3. Notes d'examen de l'étudiant
create table if not exists public.student_grades (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  course_id text not null,
  ue_code text not null,
  course_title text not null,
  bloc text not null,
  ects int not null default 5,
  session text not null default 'Janvier',
  score numeric(4,2),
  unique (student_id, course_id)
);

-- 4. Demandes de documents au secrétariat HEL
create table if not exists public.student_document_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  doc_type text not null,
  comment text,
  status text not null default 'En attente',
  created_at timestamptz not null default now()
);

-- Activation de la sécurité RLS (Row Level Security)
alter table public.student_profiles enable row level security;
alter table public.student_courses enable row level security;
alter table public.student_grades enable row level security;
alter table public.student_document_requests enable row level security;

-- Politiques : chaque étudiant lit et modifie uniquement ses propres données
create policy "Profil personnel" on public.student_profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Cours personnels" on public.student_courses
  for all using (auth.uid() = student_id) with check (auth.uid() = student_id);

create policy "Notes personnelles" on public.student_grades
  for all using (auth.uid() = student_id) with check (auth.uid() = student_id);

create policy "Demandes personnelles" on public.student_document_requests
  for all using (auth.uid() = student_id) with check (auth.uid() = student_id);