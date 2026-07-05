"use client";

import { BadgeStatusu, inputCls } from "@/components/ui/Podstawowe";
import { dataKrotka, godzina } from "@/lib/format";
import {
  STATUS_WYWIADU_LABEL,
  type Klient,
  type StatusWywiadu,
  type Wywiad,
} from "@/lib/types";
import { ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

const FILTRY: (StatusWywiadu | "wszystkie")[] = [
  "wszystkie",
  "szkic",
  "w_trakcie",
  "zakonczony",
  "oferta_wyslana",
];

export function ListaWywiadow({
  wywiady,
  klienci,
}: {
  wywiady: Wywiad[];
  klienci: Map<string, Klient>;
}) {
  const [filtr, setFiltr] = useState<StatusWywiadu | "wszystkie">("wszystkie");
  const [szukaj, setSzukaj] = useState("");

  const widoczne = useMemo(() => {
    const fraza = szukaj.trim().toLowerCase();
    return wywiady
      .filter((w) => filtr === "wszystkie" || w.status === filtr)
      .filter((w) => {
        if (!fraza) return true;
        const klient = w.klient_id ? klienci.get(w.klient_id) : null;
        return [klient?.imie_nazwisko, klient?.adres, klient?.numer_vlt]
          .filter(Boolean)
          .some((t) => t!.toLowerCase().includes(fraza));
      })
      .sort((a, b) => b.data_wizyty.localeCompare(a.data_wizyty));
  }, [wywiady, klienci, filtr, szukaj]);

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Moje wywiady</h2>
      <div className="mb-3 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-700" />
          <input
            className={`${inputCls} pl-11`}
            placeholder="Szukaj: klient, adres, numer VLT…"
            value={szukaj}
            onChange={(e) => setSzukaj(e.target.value)}
          />
        </div>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTRY.map((f) => (
          <button
            key={f}
            onClick={() => setFiltr(f)}
            className={`min-h-[40px] rounded-full border px-4 text-sm transition-colors ${
              filtr === f
                ? "border-gold-500 bg-gold-500/10 text-gold-400"
                : "border-navy-600 text-ink-500 hover:text-ink-300"
            }`}
          >
            {f === "wszystkie" ? "Wszystkie" : STATUS_WYWIADU_LABEL[f]}
          </button>
        ))}
      </div>
      <div className="space-y-2.5">
        {widoczne.length === 0 && (
          <p className="rounded-2xl border border-dashed border-navy-600 p-6 text-center text-sm text-ink-500">
            Brak wywiadów spełniających kryteria.
          </p>
        )}
        {widoczne.map((w) => {
          const klient = w.klient_id ? klienci.get(w.klient_id) : null;
          return (
            <Link
              key={w.id}
              href={`/wywiad/${w.id}`}
              className="flex items-center gap-4 rounded-2xl border border-navy-700 bg-navy-900 p-4 transition-colors hover:border-navy-500"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-medium text-ink-100">
                    {klient?.imie_nazwisko ?? "Nowy klient (do uzupełnienia)"}
                  </span>
                  <BadgeStatusu status={w.status} />
                </div>
                <div className="mt-1 truncate text-[13px] text-ink-500">
                  {klient?.adres ?? "—"}
                </div>
                <div className="mt-1 font-mono text-xs text-ink-700">
                  Wizyta: {dataKrotka(w.data_wizyty)} {godzina(w.data_wizyty)}
                  {klient?.numer_vlt ? ` · ${klient.numer_vlt}` : ""}
                </div>
              </div>
              <ChevronRight size={20} className="shrink-0 text-ink-700" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
