"use client";

import { Input, Przycisk, TextArea } from "@/components/ui/Podstawowe";
import { dniWstecz, postepNawyku, statystykiNawykow } from "@/lib/nawyki";
import type { KolorNawyku, Nawyk, WpisNawyku } from "@/lib/types";
import { Check, Flame, MoreVertical, Pencil, Plus, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";

const KOLORY: { value: KolorNawyku; label: string; className: string }[] = [
  { value: "gold", label: "Złoty", className: "bg-gold-500" },
  { value: "blue", label: "Niebieski", className: "bg-sky-400" },
  { value: "green", label: "Zielony", className: "bg-emerald-400" },
  { value: "purple", label: "Fioletowy", className: "bg-violet-400" },
];

type Props = {
  nawyki: Nawyk[];
  wpisy: WpisNawyku[];
  onToggle: (nawyk: Nawyk, wykonano: boolean) => Promise<void>;
  onSave: (data: Omit<Nawyk, "id" | "user_id" | "utworzono">, id?: string) => Promise<void>;
  onDelete: (nawyk: Nawyk) => Promise<void>;
};

export function PanelNawykow({ nawyki, wpisy, onToggle, onSave, onDelete }: Props) {
  const [formularz, setFormularz] = useState<Nawyk | "nowy" | null>(null);
  const dni = useMemo(() => dniWstecz(7), []);
  const dzis = dni[dni.length - 1];
  const stats = statystykiNawykow(nawyki, wpisy, dni);

  return (
    <div className="space-y-7">
      <div className="grid grid-cols-3 gap-3">
        <Statystyka label="Dzisiaj" value={`${stats.wykonaneDzis}/${nawyki.length}`} />
        <Statystyka label="Ostatnie 7 dni" value={`${stats.procent}%`} />
        <Statystyka label="Seria dni" value={`${stats.seria}`} ikona={<Flame size={18} />} />
      </div>

      <section className="rounded-2xl border border-navy-700 bg-navy-900 p-4 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Dzisiejsze nawyki</h2>
            <p className="mt-1 text-sm text-ink-500">Małe kroki, które budują dobry dzień.</p>
          </div>
          <Przycisk className="shrink-0 px-3 sm:px-4" onClick={() => setFormularz("nowy")}>
            <Plus size={18} /> <span className="hidden sm:inline">Dodaj nawyk</span>
          </Przycisk>
        </div>
        <div className="space-y-2">
          {nawyki.length === 0 && (
            <div className="rounded-xl border border-dashed border-navy-600 p-8 text-center text-sm text-ink-500">
              Dodaj pierwszy nawyk, aby zacząć śledzić swój dzień.
            </div>
          )}
          {nawyki.map((nawyk) => {
            const wykonano = wpisy.some((wpis) => wpis.nawyk_id === nawyk.id && wpis.data === dzis && wpis.wykonano);
            const postep = postepNawyku(nawyk.id, wpisy, dni);
            return (
              <div key={nawyk.id} className="flex items-center gap-3 rounded-xl border border-navy-700 bg-navy-850 p-3">
                <button
                  type="button"
                  aria-label={`${wykonano ? "Cofnij" : "Oznacz"}: ${nawyk.nazwa}`}
                  aria-pressed={wykonano}
                  onClick={() => void onToggle(nawyk, !wykonano)}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 transition-colors ${
                    wykonano ? "border-emerald-400 bg-emerald-400 text-navy-950" : "border-navy-600 hover:border-gold-500"
                  }`}
                >
                  {wykonano && <Check size={21} strokeWidth={3} />}
                </button>
                <div className="min-w-0 flex-1">
                  <div className={`font-medium ${wykonano ? "text-ink-500 line-through" : "text-ink-100"}`}>{nawyk.nazwa}</div>
                  {nawyk.opis && <div className="truncate text-xs text-ink-500">{nawyk.opis}</div>}
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-navy-700">
                      <div className={`h-full ${KOLORY.find((k) => k.value === nawyk.kolor)?.className ?? "bg-gold-500"}`} style={{ width: `${postep}%` }} />
                    </div>
                    <span className="font-mono text-[11px] text-ink-500">{postep}%</span>
                  </div>
                </div>
                <details className="relative">
                  <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-lg text-ink-500 hover:bg-navy-800 hover:text-ink-100">
                    <MoreVertical size={18} />
                  </summary>
                  <div className="absolute right-0 top-11 z-10 w-36 rounded-xl border border-navy-600 bg-navy-900 p-1 shadow-xl">
                    <button type="button" onClick={() => setFormularz(nawyk)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-navy-800"><Pencil size={14} /> Edytuj</button>
                    <button type="button" onClick={() => void onDelete(nawyk)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-300 hover:bg-red-950/40"><Trash2 size={14} /> Usuń</button>
                  </div>
                </details>
              </div>
            );
          })}
        </div>
      </section>

      {formularz && (
        <FormularzNawyku
          nawyk={formularz === "nowy" ? undefined : formularz}
          onClose={() => setFormularz(null)}
          onSave={async (data) => { await onSave(data, formularz === "nowy" ? undefined : formularz.id); setFormularz(null); }}
        />
      )}
    </div>
  );
}

function Statystyka({ label, value, ikona }: { label: string; value: string; ikona?: React.ReactNode }) {
  return <div className="rounded-2xl border border-navy-700 bg-navy-900 p-3 sm:p-4"><div className="flex items-center gap-1 text-xs text-ink-500">{ikona}{label}</div><div className="mt-1 font-mono text-xl font-semibold text-ink-100 sm:text-2xl">{value}</div></div>;
}

function FormularzNawyku({ nawyk, onClose, onSave }: { nawyk?: Nawyk; onClose: () => void; onSave: (data: Omit<Nawyk, "id" | "user_id" | "utworzono">) => Promise<void> }) {
  const [nazwa, setNazwa] = useState(nawyk?.nazwa ?? "");
  const [opis, setOpis] = useState(nawyk?.opis ?? "");
  const [kolor, setKolor] = useState<KolorNawyku>(nawyk?.kolor ?? "gold");
  const [zapisuje, setZapisuje] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!nazwa.trim()) return;
    setZapisuje(true);
    await onSave({ nazwa: nazwa.trim(), opis: opis.trim(), kolor, aktywny: true });
    setZapisuje(false);
  }
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="formularz-nawyku">
    <form onSubmit={submit} className="w-full max-w-lg space-y-4 rounded-t-3xl border border-navy-700 bg-navy-900 p-5 sm:rounded-3xl sm:p-6">
      <div className="flex items-center justify-between"><h2 id="formularz-nawyku" className="text-lg font-semibold">{nawyk ? "Edytuj nawyk" : "Nowy nawyk"}</h2><button type="button" onClick={onClose} aria-label="Zamknij" className="text-ink-500 hover:text-ink-100"><X size={20} /></button></div>
      <label className="block text-sm text-ink-300">Nazwa<Input autoFocus required maxLength={80} value={nazwa} onChange={(e) => setNazwa(e.target.value)} placeholder="np. 10 minut czytania" className="mt-1.5" /></label>
      <label className="block text-sm text-ink-300">Opis (opcjonalnie)<TextArea maxLength={160} value={opis} onChange={(e) => setOpis(e.target.value)} placeholder="Co pomoże Ci go wykonać?" className="mt-1.5" /></label>
      <fieldset><legend className="mb-2 text-sm text-ink-300">Kolor</legend><div className="flex gap-3">{KOLORY.map((opcja) => <button type="button" key={opcja.value} aria-label={opcja.label} aria-pressed={kolor === opcja.value} onClick={() => setKolor(opcja.value)} className={`h-9 w-9 rounded-full ${opcja.className} ${kolor === opcja.value ? "ring-2 ring-ink-100 ring-offset-2 ring-offset-navy-900" : "opacity-50"}`} />)}</div></fieldset>
      <div className="flex justify-end gap-3 pt-2"><Przycisk type="button" wariant="kontur" onClick={onClose}>Anuluj</Przycisk><Przycisk type="submit" disabled={zapisuje}>{zapisuje ? "Zapisywanie…" : "Zapisz nawyk"}</Przycisk></div>
    </form>
  </div>;
}
