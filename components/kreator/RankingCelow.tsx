"use client";

import { CEL_LABEL, type CelKlienta } from "@/lib/types";
import { RotateCcw } from "lucide-react";

// Uszeregowanie celów klienta: dotknięcia w kolejności ważności (1, 2, 3, 4).
// Prostsze w terenie niż przeciąganie, działa pewnie na każdym ekranie dotykowym.

const WSZYSTKIE: CelKlienta[] = ["oszczednosci", "niezaleznosc", "ekologia", "przyszlosc"];

export function RankingCelow({
  ranking,
  onChange,
}: {
  ranking: CelKlienta[];
  onChange: (r: CelKlienta[]) => void;
}) {
  function kliknij(cel: CelKlienta) {
    if (ranking.includes(cel)) return;
    onChange([...ranking, cel]);
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm text-ink-500">
          Dotknij kart w kolejności ważności dla klienta (1 = najważniejsze).
        </p>
        {ranking.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="flex min-h-[44px] items-center gap-1.5 px-2 text-sm text-gold-500"
          >
            <RotateCcw size={16} />
            Od nowa
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {WSZYSTKIE.map((cel) => {
          const pozycja = ranking.indexOf(cel);
          const wybrany = pozycja !== -1;
          return (
            <button
              key={cel}
              type="button"
              onClick={() => kliknij(cel)}
              className={`flex min-h-[64px] items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all active:scale-[0.97] ${
                wybrany
                  ? "border-gold-500 bg-gold-500/10"
                  : "border-navy-600 bg-navy-850 hover:border-navy-500"
              }`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-lg font-semibold ${
                  wybrany ? "bg-gold-500 text-navy-950" : "bg-navy-700 text-ink-700"
                }`}
              >
                {wybrany ? pozycja + 1 : "·"}
              </span>
              <span className={wybrany ? "text-gold-300" : "text-ink-300"}>
                {CEL_LABEL[cel]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
