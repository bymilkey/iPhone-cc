"use client";

// Kolejka synchronizacji dla trybu Supabase: operacje zapisu wykonane bez
// sieci trafiają do localStorage i są odtwarzane po zdarzeniu `online`.
// W trybie mock dane i tak żyją lokalnie, więc kolejka nie jest potrzebna.

const QUEUE_KEY = "voltri:sync-queue:v1";

export interface OperacjaSync {
  id: string;
  tabela: string;
  akcja: "insert" | "update";
  rekordId: string;
  payload: Record<string, unknown>;
  utworzono: string;
}

type Wykonawca = (op: OperacjaSync) => Promise<void>;

export function czytajKolejke(): OperacjaSync[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(QUEUE_KEY) ?? "[]") as OperacjaSync[];
  } catch {
    return [];
  }
}

function zapiszKolejke(ops: OperacjaSync[]) {
  window.localStorage.setItem(QUEUE_KEY, JSON.stringify(ops));
}

export function dodajDoKolejki(op: Omit<OperacjaSync, "id" | "utworzono">) {
  const ops = czytajKolejke();
  ops.push({
    ...op,
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    utworzono: new Date().toISOString(),
  });
  zapiszKolejke(ops);
}

let podpieto = false;

/** Podpina automatyczne opróżnianie kolejki po odzyskaniu sieci. */
export function uruchomSync(wykonaj: Wykonawca) {
  if (podpieto || typeof window === "undefined") return;
  podpieto = true;

  const flush = async () => {
    let ops = czytajKolejke();
    while (ops.length > 0 && navigator.onLine) {
      const op = ops[0];
      try {
        await wykonaj(op);
        ops = ops.slice(1);
        zapiszKolejke(ops);
      } catch {
        break; // spróbujemy przy następnym `online`
      }
    }
  };

  window.addEventListener("online", () => void flush());
  void flush();
}

// — Autozapis szkicu kreatora (wspólny dla obu trybów) —
// Kopia robocza w localStorage chroni przed utratą danych nawet gdy
// zapis do źródła danych się nie powiedzie.

const DRAFT_PREFIX = "voltri:szkic:";

export function zapiszSzkicLokalnie(wywiadId: string, dane: unknown) {
  try {
    window.localStorage.setItem(DRAFT_PREFIX + wywiadId, JSON.stringify(dane));
  } catch {
    // pełny storage — świadomie ignorujemy, źródłem prawdy jest DataSource
  }
}

export function czytajSzkicLokalny<T>(wywiadId: string): T | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_PREFIX + wywiadId);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function usunSzkicLokalny(wywiadId: string) {
  window.localStorage.removeItem(DRAFT_PREFIX + wywiadId);
}
