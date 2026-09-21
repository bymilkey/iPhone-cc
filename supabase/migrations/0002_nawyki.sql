create table if not exists public.nawyki (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profile(id) on delete cascade,
  nazwa text not null check (char_length(nazwa) between 1 and 80),
  opis text not null default '',
  kolor text not null default 'gold' check (kolor in ('gold', 'blue', 'green', 'purple')),
  aktywny boolean not null default true,
  utworzono timestamptz not null default now()
);

create table if not exists public.wpisy_nawykow (
  id uuid primary key default gen_random_uuid(),
  nawyk_id uuid not null references public.nawyki(id) on delete cascade,
  user_id uuid not null references public.profile(id) on delete cascade,
  data date not null,
  wykonano boolean not null default false,
  unique (nawyk_id, data)
);

alter table public.nawyki enable row level security;
alter table public.wpisy_nawykow enable row level security;

create policy "nawyki własne" on public.nawyki for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "wpisy własne" on public.wpisy_nawykow for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
