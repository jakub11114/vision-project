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

-- 3. Włączenie Row Level Security (RLS) i polityki dostępu na start (bez logowania)
alter table public.subjects enable row level security;
alter table public.notes enable row level security;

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
