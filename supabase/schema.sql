-- 1. Tabela przedmiotów
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

-- 2. Tabela notatek powiązana z przedmiotem (ON DELETE CASCADE usuwa notatki wraz z przedmiotem)
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  title text not null,
  content text not null default '',
  created_at timestamptz not null default now()
);

-- Indeks przyspieszający wyszukiwanie notatek dla wybranego przedmiotu
create index if not exists notes_subject_id_idx on public.notes(subject_id);

-- 3. Tabela wygenerowanych fiszek i quizów ABCD (powiązana z notatką i przedmiotem)
create table if not exists public.study_materials (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  note_id uuid not null references public.notes(id) on delete cascade,
  mode text not null check (mode in ('flashcards', 'quiz')),
  items jsonb not null,
  created_at timestamptz not null default now(),
  unique (note_id, mode)
);

create index if not exists study_materials_note_id_idx on public.study_materials(note_id);
create index if not exists study_materials_subject_id_idx on public.study_materials(subject_id);

-- 4. Tabela nadchodzących testów / kolokwiów (licznik czasu)
create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  exam_date timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists exams_exam_date_idx on public.exams(exam_date);

-- 5. Włączenie Row Level Security (RLS) i polityki dostępu na start (bez logowania)
alter table public.subjects enable row level security;
alter table public.notes enable row level security;
alter table public.study_materials enable row level security;
alter table public.exams enable row level security;

drop policy if exists "Allow public access to subjects" on public.subjects;
create policy "Allow public access to subjects"
  on public.subjects
  for all
  using (true)
  with check (true);

drop policy if exists "Allow public access to notes" on public.notes;
create policy "Allow public access to notes"
  on public.notes
  for all
  using (true)
  with check (true);

drop policy if exists "Allow public access to study_materials" on public.study_materials;
create policy "Allow public access to study_materials"
  on public.study_materials
  for all
  using (true)
  with check (true);

drop policy if exists "Allow public access to exams" on public.exams;
create policy "Allow public access to exams"
  on public.exams
  for all
  using (true)
  with check (true);
