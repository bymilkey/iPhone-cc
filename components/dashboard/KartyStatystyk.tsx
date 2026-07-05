import type { Wywiad, Zadanie } from "@/lib/types";
import { CalendarClock, ClipboardList, FileCheck2, ListTodo } from "lucide-react";

export function KartyStatystyk({
  wywiady,
  zadania,
}: {
  wywiady: Wywiad[];
  zadania: Zadanie[];
}) {
  const wToku = wywiady.filter((w) => w.status === "szkic" || w.status === "w_trakcie").length;
  const zaplanowane = wywiady.filter(
    (w) => new Date(w.data_wizyty) >= new Date() && w.status !== "oferta_wyslana"
  ).length;
  const gotoweDoOferty = wywiady.filter((w) => w.status === "zakonczony").length;
  const mojeZadania = zadania.filter((z) => z.status === "otwarte").length;

  const karty = [
    { ikona: ClipboardList, label: "Wywiady w toku", wartosc: wToku },
    { ikona: CalendarClock, label: "Zaplanowane wizyty", wartosc: zaplanowane },
    { ikona: FileCheck2, label: "Gotowe do oferty", wartosc: gotoweDoOferty },
    { ikona: ListTodo, label: "Moje zadania", wartosc: mojeZadania },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {karty.map((k) => (
        <div
          key={k.label}
          className="rounded-2xl border border-navy-700 bg-navy-900 p-4"
        >
          <k.ikona size={20} className="text-gold-500" />
          <div className="mt-2 font-mono text-3xl font-semibold text-ink-100">
            {k.wartosc}
          </div>
          <div className="mt-1 text-[13px] text-ink-500">{k.label}</div>
        </div>
      ))}
    </div>
  );
}
