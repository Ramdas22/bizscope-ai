create table if not exists public.saved_research (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  question text,
  mode text not null default 'quick' check (mode in ('quick', 'deep')),
  budget numeric,
  location text,
  preferences jsonb not null default '{}'::jsonb,
  answer text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists saved_research_user_updated_idx
  on public.saved_research (user_id, updated_at desc);

alter table public.saved_research enable row level security;

drop policy if exists "Users can view their saved research" on public.saved_research;
create policy "Users can view their saved research"
  on public.saved_research for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their saved research" on public.saved_research;
create policy "Users can insert their saved research"
  on public.saved_research for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their saved research" on public.saved_research;
create policy "Users can update their saved research"
  on public.saved_research for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their saved research" on public.saved_research;
create policy "Users can delete their saved research"
  on public.saved_research for delete
  using (auth.uid() = user_id);

create or replace function public.touch_saved_research_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists saved_research_updated_at on public.saved_research;
create trigger saved_research_updated_at
before update on public.saved_research
for each row execute function public.touch_saved_research_updated_at();
