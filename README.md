# Voltri — aplikacja terenowa doradcy technicznego

Cyfrowa wersja 7-stronicowego formularza wywiadu Voltri (13 sekcji, 0–12) dla doradców OZE:
kreator wywiadu z autozapisem i trybem offline, zdjęcia z aparatu, upload dokumentów,
nagrywanie rozmowy ze zgodą RODO i transkrypcją (Whisper PL), generowanie oferty
netto / VAT (8% / 23%) / brutto w stylu Voltri (granat/złoto).

## Szybki start (tryb demo, bez backendu)

```bash
npm install
npm run dev
```

Otwórz `http://localhost:3000`. Konta demo (hasło `voltri2026`):

- `m.zawadzki@voltri.pl` — doradca (Marek Zawadzki)
- `a.kalinowska@voltri.pl` — doradca (Anna Kalinowska)
- `admin@voltri.pl` — admin (widzi wszystkie wywiady)

W trybie demo dane żyją w `localStorage`, a zdjęcia / dokumenty / nagrania w IndexedDB —
autozapis i praca offline działają od razu, bez konfiguracji.

## Architektura

```
app/                    # Next.js App Router (ekrany po polsku)
  login/                # logowanie
  (app)/                # część chroniona: pulpit, wywiad, kreator, oferta, PDF
  api/transcribe        # Whisper (PL) — wymienny adapter
  api/summarize         # Claude — podsumowanie rozmowy i propozycje zadań
components/             # kreator (stepper, foto, nagrywanie), dashboard, UI
lib/
  types.ts              # model danych (Wywiad, Klient, Lead, Oferta, Zadanie, Plik)
  sekcje.ts             # definicje 13 sekcji + teksty „Dlaczego pytamy"
  produkty.ts           # katalog produktów Voltri
  oferta.ts             # dobór produktów i wyliczenia VAT
  data/                 # warstwa danych: DataSource → mock | supabase
  offline.ts            # autozapis szkicu + kolejka synchronizacji
  ai/                   # adaptery Whisper / Claude (wymienne)
supabase/               # migracje (tabele, RLS, Storage) + seed
```

UI korzysta wyłącznie z interfejsu `DataSource` (`lib/data/index.ts`) — przełączenie
mock → Supabase nie wymaga zmian w komponentach.

## Podpięcie Supabase (produkcja)

1. Utwórz projekt na [supabase.com](https://supabase.com) (ten sam, którego używa główny
   dashboard Voltri, albo nowy).
2. Zastosuj migrację: `supabase db push` lub wklej `supabase/migrations/0001_init.sql`
   w SQL Editorze. Tworzy tabele, typy, **RLS** (doradca widzi tylko swoje dane,
   `admin` wszystko), bucket Storage `wywiady` z politykami oraz trigger zakładający
   profil po rejestracji konta.
3. Załóż konta doradców: Dashboard → Authentication → Add user, następnie ustaw role
   i dane profili wg `supabase/seed.sql`.
4. Ustaw zmienne środowiskowe (patrz `.env.example`):
   ```
   NEXT_PUBLIC_DATA_SOURCE=supabase
   NEXT_PUBLIC_SUPABASE_URL=https://<projekt>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
   ```
5. Pliki trafiają do bucketa `wywiady` (ścieżka `<wywiad_id>/<plik>`), odczyt przez
   signed URL. Zapisy wykonane offline trafiają do kolejki w `localStorage`
   i są synchronizowane po zdarzeniu `online` (`lib/offline.ts`).

## Transkrypcja i AI

- `POST /api/transcribe` — przyjmuje nagranie (webm/opus z `MediaRecorder`), wywołuje
  **OpenAI Whisper** z `language=pl`. Klucz: `OPENAI_API_KEY`. Bez klucza zwraca
  transkrypt demo, żeby przepływ działał end-to-end.
- `POST /api/summarize` — wysyła transkrypt do **Claude API** (klucz
  `ANTHROPIC_API_KEY`) i zwraca kluczowe ustalenia + proponowane zadania follow-up.
- Oba adaptery są wydzielone w `lib/ai/index.ts` — wymiana dostawcy (np. lokalny
  Whisper, inna wersja modelu) to zmiana jednej klasy. Można je też przenieść do
  Supabase Edge Function bez zmian w UI (endpointy pozostają te same).

## Komendy

```bash
npm run dev        # serwer deweloperski
npm run build      # build produkcyjny
npm run start      # serwer produkcyjny
npm run typecheck  # kontrola typów
```

Test przepływu end-to-end (wymaga uruchomionego `npm run start` i Chromium
Playwrighta): `SHOTS_DIR=/tmp/shots node scripts/e2e.mjs` — przechodzi cały
scenariusz: login → dashboard (filtry) → kreator (autozapis + reload, zdjęcie,
nagrywanie ze zgodą RODO) → zakończenie wywiadu → oferta → widok PDF.

## PWA / teren

- Manifest + service worker (`public/sw.js`, rejestrowany tylko w produkcji) cache'ują
  powłokę aplikacji — po utracie zasięgu apka dalej działa.
- Kreator zapisuje szkic do `localStorage` **po każdej zmianie** (natychmiast), a do
  źródła danych z debounce; wskaźnik w pasku pokazuje „Zapisano / Offline — zapis lokalny".
- Walidacja jest nieblokująca: braki są oznaczane, ale wywiad zawsze można zapisać.
