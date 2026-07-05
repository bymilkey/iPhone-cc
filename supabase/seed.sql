-- Dane testowe dla realnej bazy Supabase.
-- UWAGA: najpierw utwórz konta w Auth (Dashboard → Authentication → Add user):
--   m.zawadzki@voltri.pl / voltri2026
--   a.kalinowska@voltri.pl / voltri2026
--   admin@voltri.pl / voltri2026
-- a poniżej podmień UUID na identyfikatory z auth.users.

-- \set marek  '00000000-0000-0000-0000-000000000001'
-- \set anna   '00000000-0000-0000-0000-000000000002'
-- \set admin  '00000000-0000-0000-0000-000000000003'

update profile set imie_nazwisko = 'Marek Zawadzki', rola = 'doradca', telefon = '+48 601 402 118'
  where email = 'm.zawadzki@voltri.pl';
update profile set imie_nazwisko = 'Anna Kalinowska', rola = 'doradca', telefon = '+48 605 887 341'
  where email = 'a.kalinowska@voltri.pl';
update profile set imie_nazwisko = 'Tomasz Voltri (Admin)', rola = 'admin', telefon = '+48 600 100 001'
  where email = 'admin@voltri.pl';

insert into klienci (id, imie_nazwisko, telefon, email, adres, typ_obiektu, numer_vlt) values
  (gen_random_uuid(), 'Krzysztof i Ewa Malinowscy', '+48 512 334 908', 'k.malinowski@wp.pl', 'ul. Wrzosowa 14, 15-521 Białystok (Zaścianki)', 'dom_jednorodzinny', 'VLT-2026-0131'),
  (gen_random_uuid(), 'Barbara Sokołowska', '+48 604 221 576', 'b.sokolowska@gmail.com', 'ul. Klonowa 8, 16-400 Suwałki', 'dom_jednorodzinny', 'VLT-2026-0134'),
  (gen_random_uuid(), 'Gospodarstwo Rolne Jan Dąbrowski', '+48 508 771 203', 'jdabrowski.rolnik@o2.pl', 'Kolonia Bargłów 21, 16-320 Bargłów Kościelny', 'gospodarstwo', 'VLT-2026-0119'),
  (gen_random_uuid(), 'Piotr Wasilewski', '+48 792 445 610', 'piotr.wasilewski85@gmail.com', 'ul. Jeziorna 3, 19-300 Ełk', 'dom_jednorodzinny', 'VLT-2026-0140'),
  (gen_random_uuid(), 'Masarnia "Smakosz" Sp. z o.o.', '+48 86 218 44 12', 'biuro@masarnia-smakosz.pl', 'ul. Przemysłowa 11, 18-400 Łomża', 'firma', 'VLT-2026-0122'),
  (gen_random_uuid(), 'Agnieszka i Paweł Borkowscy', '+48 511 902 384', 'borkowscy.dom@gmail.com', 'ul. Rybacka 27, 16-300 Augustów', 'dom_jednorodzinny', 'VLT-2026-0137'),
  (gen_random_uuid(), 'Stanisław Kowalczyk', '+48 668 340 271', 'st.kowalczyk1958@interia.pl', 'Ogrodniki 7, 16-500 Sejny', 'dom_jednorodzinny', 'VLT-2026-0126'),
  (gen_random_uuid(), 'Pensjonat "Nad Neclą" Marta Urbanowicz', '+48 87 421 30 55', 'recepcja@nadnecla.pl', 'ul. Mazurska 4, 11-500 Giżycko', 'firma', 'VLT-2026-0128');

-- Przykładowy wywiad dla Marka (podmień handlowiec_id):
-- insert into wywiady (handlowiec_id, klient_id, status, data_wizyty, dane_sekcji)
-- select :'marek', id, 'w_trakcie', now(), '{"s2": {"roczne_kwh": 5850, "taryfa": "G11"}}'::jsonb
-- from klienci where numer_vlt = 'VLT-2026-0131';

-- Pełne dane sekcji znajdziesz w lib/data/seed.ts — struktura jsonb jest identyczna
-- z typem DaneSekcji (lib/types.ts), można je skopiować 1:1.
