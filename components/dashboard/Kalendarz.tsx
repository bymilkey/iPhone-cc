"use client";

import type { Klient, Wywiad } from "@/lib/types";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

const DNI = ["Pn", "Wt", "Śr", "Cz", "Pt", "So", "Nd"];

export function Kalendarz({
  wywiady,
  klienci,
}: {
  wywiady: Wywiad[];
  klienci: Map<string, Klient>;
}) {
  const [miesiac, setMiesiac] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const wizytyWgDnia = useMemo(() => {
    const mapa = new Map<string, Wywiad[]>();
    for (const w of wywiady) {
      const klucz = w.data_wizyty.slice(0, 10);
      mapa.set(klucz, [...(mapa.get(klucz) ?? []), w]);
    }
    return mapa;
  }, [wywiady]);

  const dniMiesiaca = useMemo(() => {
    const pierwszy = new Date(miesiac);
    const przesuniecie = (pierwszy.getDay() + 6) % 7; // poniedziałek = 0
    const dni: (Date | null)[] = Array(przesuniecie).fill(null);
    const ostatni = new Date(miesiac.getFullYear(), miesiac.getMonth() + 1, 0).getDate();
    for (let d = 1; d <= ostatni; d++) {
      dni.push(new Date(miesiac.getFullYear(), miesiac.getMonth(), d));
    }
    return dni;
  }, [miesiac]);

  const dzisKlucz = new Date().toISOString().slice(0, 10);
  const [wybrany, setWybrany] = useState<string | null>(dzisKlucz);
  const wizytyWybrane = wybrany ? (wizytyWgDnia.get(wybrany) ?? []) : [];

  function kluczDnia(d: Date) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
  }

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Kalendarz wizyt</h2>
      <div className="rounded-2xl border border-navy-700 bg-navy-900 p-4">
        <div className="mb-3 flex items-center justify-between">
          <button
            aria-label="Poprzedni miesiąc"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-500 hover:bg-navy-800"
            onClick={() => setMiesiac(new Date(miesiac.getFullYear(), miesiac.getMonth() - 1, 1))}
          >
            <ChevronLeft size={20} />
          </button>
          <div className="font-medium capitalize">
            {miesiac.toLocaleDateString("pl-PL", { month: "long", year: "numeric" })}
          </div>
          <button
            aria-label="Następny miesiąc"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-ink-500 hover:bg-navy-800"
            onClick={() => setMiesiac(new Date(miesiac.getFullYear(), miesiac.getMonth() + 1, 1))}
          >
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {DNI.map((d) => (
            <div key={d} className="py-1 text-xs text-ink-700">
              {d}
            </div>
          ))}
          {dniMiesiaca.map((d, i) => {
            if (!d) return <div key={`pusty-${i}`} />;
            const klucz = kluczDnia(d);
            const liczba = wizytyWgDnia.get(klucz)?.length ?? 0;
            const dzis = klucz === dzisKlucz;
            return (
              <button
                key={klucz}
                onClick={() => setWybrany(klucz)}
                className={`relative flex min-h-[44px] flex-col items-center justify-center rounded-lg text-sm transition-colors ${
                  wybrany === klucz
                    ? "bg-gold-500/15 text-gold-300"
                    : dzis
                      ? "bg-navy-800 text-ink-100"
                      : "text-ink-300 hover:bg-navy-800"
                }`}
              >
                {d.getDate()}
                {liczba > 0 && (
                  <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-gold-500" />
                )}
              </button>
            );
          })}
        </div>
        {wybrany && (
          <div className="mt-3 border-t border-navy-800 pt-3">
            {wizytyWybrane.length === 0 ? (
              <p className="text-sm text-ink-700">Brak wizyt tego dnia.</p>
            ) : (
              wizytyWybrane.map((w) => {
                const klient = w.klient_id ? klienci.get(w.klient_id) : null;
                return (
                  <Link
                    key={w.id}
                    href={`/wywiad/${w.id}`}
                    className="block rounded-lg px-2 py-2 text-sm hover:bg-navy-800"
                  >
                    <span className="font-mono text-xs text-gold-500">
                      {new Date(w.data_wizyty).toLocaleTimeString("pl-PL", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>{" "}
                    {klient?.imie_nazwisko ?? "Nowy klient"}
                    <span className="block truncate text-xs text-ink-500">
                      {klient?.adres ?? ""}
                    </span>
                  </Link>
                );
              })
            )}
          </div>
        )}
      </div>
    </section>
  );
}
