-- Voltri — schemat aplikacji terenowej doradcy.
-- Izolacja danych: RLS — doradca widzi tylko swoje rekordy, admin wszystko.

create type rola_uzytkownika as enum ('doradca', 'admin');
create type status_wywiadu as enum ('szkic', 'w_trakcie', 'zakonczony', 'oferta_wyslana');
create type status_leada as enum ('nowy', 'wywiad', 'oferta', 'negocjacje', 'wygrany', 'przegrany');
create type typ_obiektu as enum ('dom_jednorodzinny', 'dom_wielorodzinny', 'gospodarstwo', 'firma', 'inny');
create type typ_zadania as enum ('oddzwonic', 'wizja_lokalna', 'przygotowac_oferte', 'doslac_dokument');
create type status_zadania as enum ('otwarte', 'zrobione');
create type typ_pliku as enum ('zdjecie', 'dokument', 'nagranie');
create type status_oferty as enum ('robocza', 'wyslana', 'zaakceptowana', 'odrzucona');

-- Profil handlowca (1:1 z auth.users)
create table profile (
  id uuid primary key references auth.users (id) on delete cascade,
  imie_nazwisko text not null,
  email text not null,
  rola rola_uzytkownika not null default 'doradca',
  telefon text
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profile where id = auth.uid() and rola = 'admin');
$$;

create table klienci (
  id uuid primary key default gen_random_uuid(),
  imie_nazwisko text not null default '',
  telefon text not null default '',
  email text not null default '',
  adres text not null default '',
  typ_obiektu typ_obiektu not null default 'dom_jednorodzinny',
  numer_vlt text not null default ''
);

create table leady (
  id uuid primary key default gen_random_uuid(),
  klient_id uuid references klienci (id) on delete set null,
  handlowiec_id uuid not null references profile (id),
  zrodlo text not null default '',
  status status_leada not null default 'nowy',
  wartosc_szacowana numeric not null default 0,
  utworzono timestamptz not null default now()
);

create table wywiady (
  id uuid primary key default gen_random_uuid(),
  handlowiec_id uuid not null references profile (id),
  klient_id uuid references klienci (id) on delete set null,
  lead_id uuid references leady (id) on delete set null,
  status status_wywiadu not null default 'szkic',
  data_wizyty timestamptz not null default now(),
  dane_sekcji jsonb not null default '{}'::jsonb,
  nagranie_url text,
  zgoda_rodo boolean not null default false,
  transkrypt text,
  podsumowanie_ai text,
  utworzono timestamptz not null default now(),
  zaktualizowano timestamptz not null default now()
);

create table zadania (
  id uuid primary key default gen_random_uuid(),
  wywiad_id uuid references wywiady (id) on delete cascade,
  handlowiec_id uuid not null references profile (id),
  typ typ_zadania not null,
  opis text not null default '',
  termin date not null,
  status status_zadania not null default 'otwarte'
);

create table oferty (
  id uuid primary key default gen_random_uuid(),
  wywiad_id uuid not null references wywiady (id) on delete cascade,
  klient_id uuid not null references klienci (id),
  handlowiec_id uuid not null references profile (id),
  numer text not null,
  pozycje jsonb not null default '[]'::jsonb,
  suma_netto numeric not null default 0,
  suma_vat numeric not null default 0,
  suma_brutto numeric not null default 0,
  stawka_vat_domyslna int not null default 8 check (stawka_vat_domyslna in (8, 23)),
  status status_oferty not null default 'robocza',
  utworzono timestamptz not null default now()
);

create table pliki (
  id uuid primary key default gen_random_uuid(),
  wywiad_id uuid not null references wywiady (id) on delete cascade,
  sekcja int not null default 0,
  url text not null,
  typ typ_pliku not null,
  nazwa text not null default '',
  opis text not null default '',
  utworzono timestamptz not null default now()
);

create index wywiady_handlowiec_idx on wywiady (handlowiec_id);
create index zadania_handlowiec_idx on zadania (handlowiec_id);
create index pliki_wywiad_idx on pliki (wywiad_id);

-- RLS
alter table profile enable row level security;
alter table klienci enable row level security;
alter table leady enable row level security;
alter table wywiady enable row level security;
alter table zadania enable row level security;
alter table oferty enable row level security;
alter table pliki enable row level security;

create policy "profil: swój lub admin" on profile
  for select using (id = auth.uid() or is_admin());

-- Klienci: widoczni dla zalogowanych (wspólna baza klientów firmy)
create policy "klienci: odczyt dla zalogowanych" on klienci
  for select using (auth.uid() is not null);
create policy "klienci: zapis dla zalogowanych" on klienci
  for insert with check (auth.uid() is not null);
create policy "klienci: edycja dla zalogowanych" on klienci
  for update using (auth.uid() is not null);

create policy "leady: swoje lub admin" on leady
  for all using (handlowiec_id = auth.uid() or is_admin())
  with check (handlowiec_id = auth.uid() or is_admin());

create policy "wywiady: swoje lub admin" on wywiady
  for all using (handlowiec_id = auth.uid() or is_admin())
  with check (handlowiec_id = auth.uid() or is_admin());

create policy "zadania: swoje lub admin" on zadania
  for all using (handlowiec_id = auth.uid() or is_admin())
  with check (handlowiec_id = auth.uid() or is_admin());

create policy "oferty: swoje lub admin" on oferty
  for all using (handlowiec_id = auth.uid() or is_admin())
  with check (handlowiec_id = auth.uid() or is_admin());

create policy "pliki: przez wywiad" on pliki
  for all using (
    exists (
      select 1 from wywiady w
      where w.id = wywiad_id and (w.handlowiec_id = auth.uid() or is_admin())
    )
  )
  with check (
    exists (
      select 1 from wywiady w
      where w.id = wywiad_id and (w.handlowiec_id = auth.uid() or is_admin())
    )
  );

-- Storage: bucket na zdjęcia / dokumenty / nagrania (ścieżka: <wywiad_id>/<plik>)
insert into storage.buckets (id, name, public) values ('wywiady', 'wywiady', false);

create policy "storage wywiady: odczyt właściciela" on storage.objects
  for select using (
    bucket_id = 'wywiady' and (
      is_admin() or exists (
        select 1 from wywiady w
        where w.id::text = (storage.foldername(name))[1] and w.handlowiec_id = auth.uid()
      )
    )
  );

create policy "storage wywiady: zapis właściciela" on storage.objects
  for insert with check (
    bucket_id = 'wywiady' and exists (
      select 1 from wywiady w
      where w.id::text = (storage.foldername(name))[1] and w.handlowiec_id = auth.uid()
    )
  );

create policy "storage wywiady: usuwanie właściciela" on storage.objects
  for delete using (
    bucket_id = 'wywiady' and (
      is_admin() or exists (
        select 1 from wywiady w
        where w.id::text = (storage.foldername(name))[1] and w.handlowiec_id = auth.uid()
      )
    )
  );

-- Automatyczne tworzenie profilu po rejestracji w Auth
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profile (id, imie_nazwisko, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'imie_nazwisko', new.email), new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
