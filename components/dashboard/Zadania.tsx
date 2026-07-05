"use client";

import { dataKrotka } from "@/lib/format";
import {
  TYP_ZADANIA_LABEL,
  type Klient,
  type Wywiad,
  type Zadanie,
} from "@/lib/types";
import { CheckCircle2, Circle } from "lucide-react";
import Link from "next/link";

export function Zadania({
  zadania,
  wywiady,
  klienci,
  onToggle,
}: {
  zadania: Zadanie[];
  wywiady: Map<string, Wywiad>;
  klienci: Map<string, Klient>;
  onToggle: (z: Zadanie) => void;
}) {
  const posortowane = [...zadania].sort((a, b) => {
    if (a.status !== b.status) return a.status === "otwarte" ? -1 : 1;
    return a.termin.localeCompare(b.termin);
  });
  const dzis = new Date().toISOString().slice(0, 10);

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Zadania follow-up</h2>
      <div className="space-y-2">
        {posortowane.length === 0 && (
          <p className="rounded-2xl border border-dashed border-navy-600 p-6 text-center text-sm text-ink-500">
            Brak zadań — wszystko zrobione.
          </p>
        )}
        {posortowane.map((z) => {
          const wywiad = z.wywiad_id ? wywiady.get(z.wywiad_id) : null;
          const klient = wywiad?.klient_id ? klienci.get(wywiad.klient_id) : null;
          const poTerminie = z.status === "otwarte" && z.termin < dzis;
          return (
            <div
              key={z.id}
              className={`flex items-start gap-3 rounded-2xl border p-3.5 ${
                z.status === "zrobione"
                  ? "border-navy-800 bg-navy-900/50 opacity-60"
                  : "border-navy-700 bg-navy-900"
              }`}
            >
              <button
                onClick={() => onToggle(z)}
                aria-label={z.status === "otwarte" ? "Oznacz jako zrobione" : "Przywróć"}
                className="mt-0.5 min-h-[44px] min-w-[44px] text-gold-500"
              >
                {z.status === "zrobione" ? (
                  <CheckCircle2 size={24} className="mx-auto" />
                ) : (
                  <Circle size={24} className="mx-auto text-ink-700" />
                )}
              </button>
              <div className="min-w-0 flex-1 py-1">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="rounded bg-navy-800 px-2 py-0.5 text-xs text-gold-400">
                    {TYP_ZADANIA_LABEL[z.typ]}
                  </span>
                  <span
                    className={`font-mono text-xs ${poTerminie ? "text-red-400" : "text-ink-500"}`}
                  >
                    do {dataKrotka(z.termin)}
                    {poTerminie && " · po terminie"}
                  </span>
                </div>
                <p className={`mt-1 text-sm ${z.status === "zrobione" ? "line-through" : ""}`}>
                  {z.opis}
                </p>
                {wywiad && (
                  <Link
                    href={`/wywiad/${wywiad.id}`}
                    className="mt-1 inline-block text-xs text-gold-500 underline-offset-2 hover:underline"
                  >
                    {klient?.imie_nazwisko ?? "Wywiad"} →
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
