# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Voltri — terenowa aplikacja webowa doradcy technicznego OZE (Next.js App Router +
TypeScript + Tailwind v4). Cyfrowa wersja 13-sekcyjnego formularza wywiadu: kreator z
autozapisem/offline, zdjęcia, nagrywanie + transkrypcja, generowanie ofert VAT 8%/23%.
Cały interfejs i nazewnictwo w kodzie po polsku.

## Commands

- `npm run dev` — dev server
- `npm run build` — production build (includes type checking)
- `npm run typecheck` — `tsc --noEmit`
- `node scripts/e2e.mjs` — Playwright smoke test of the full flow (login → kreator →
  autosave reload → photo → recording → finish → offer → PDF); needs a running
  `npm run start` server and Playwright Chromium (`CHROMIUM_PATH` to override).

No unit-test framework or linter is configured yet.

## Architecture

- **Data layer**: UI talks only to the `DataSource` interface (`lib/data/index.ts`).
  Two implementations: `mock.ts` (localStorage + IndexedDB, default) and `supabase.ts`.
  Switch via `NEXT_PUBLIC_DATA_SOURCE=mock|supabase`. Never call storage directly from
  components.
- **Interview sections 0–12**: metadata in `lib/sekcje.ts`, per-section types in
  `lib/types.ts` (`DaneSekcji`), form components in
  `components/kreator/sekcje-formularze.tsx`, human-readable rendering in
  `lib/podglad.ts` (used by details page and PDF view). Adding a field means updating
  all four places.
- **Autosave/offline**: `lib/offline.ts` — local draft saved instantly, DataSource with
  debounce; Supabase writes queue up offline and flush on `online`.
- **AI adapters**: `lib/ai/index.ts` (Whisper transcription, Claude summaries) called
  from `app/api/transcribe` and `app/api/summarize`; both fall back to demo content
  without API keys.
- **Offer math**: `lib/oferta.ts` (product selection from interview data, VAT 8% for
  residential / 23% otherwise), catalog in `lib/produkty.ts`.
- **Auth guard**: client-side in `app/(app)/layout.tsx`; demo accounts live in
  `lib/data/seed.ts` (password `voltri2026`).
- Supabase schema + RLS + Storage policies: `supabase/migrations/0001_init.sql`.
