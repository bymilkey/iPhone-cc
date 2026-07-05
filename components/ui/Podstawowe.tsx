"use client";

import { STATUS_WYWIADU_LABEL, type StatusWywiadu } from "@/lib/types";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

// Podstawowe klocki UI — duże pola dotykowe (min. 44px), motyw granat/złoto.

export function Przycisk({
  children,
  wariant = "zloty",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  wariant?: "zloty" | "ciemny" | "kontur" | "czerwony";
}) {
  const style = {
    zloty:
      "bg-gold-500 text-navy-950 hover:bg-gold-400 font-semibold disabled:opacity-40",
    ciemny: "bg-navy-800 text-ink-100 hover:bg-navy-700 disabled:opacity-40",
    kontur:
      "border border-navy-600 text-ink-300 hover:border-gold-500 hover:text-gold-400 disabled:opacity-40",
    czerwony: "bg-red-600/90 text-white hover:bg-red-500 disabled:opacity-40",
  }[wariant];
  return (
    <button
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 text-[15px] transition-colors active:scale-[0.98] ${style} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

// Uwaga: celowo <div>, nie <label> — pole często zawiera grupę przycisków
// (kafle), a button wewnątrz <label> dziedziczy jej nazwę dostępności.
export function Pole({
  label,
  children,
  brak,
}: {
  label: string;
  children: React.ReactNode;
  brak?: boolean;
}) {
  return (
    <div className="block" role="group" aria-label={label}>
      <span className="mb-1.5 flex items-center gap-2 text-sm text-ink-300">
        {label}
        {brak && (
          <span className="rounded bg-gold-500/15 px-1.5 py-0.5 text-[11px] text-gold-400">
            do uzupełnienia
          </span>
        )}
      </span>
      {children}
    </div>
  );
}

export const inputCls =
  "w-full min-h-[48px] rounded-xl border border-navy-600 bg-navy-850 px-4 text-[16px] text-ink-100 placeholder:text-ink-700 focus:border-gold-500 focus:outline-none";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputCls} ${props.className ?? ""}`} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={3}
      {...props}
      className={`${inputCls} min-h-[80px] py-3 ${props.className ?? ""}`}
    />
  );
}

/** Klikalny kafel wyboru — podstawowy element trybu "z klientem". */
export function Kafel({
  aktywny,
  onClick,
  children,
  className = "",
}: {
  aktywny: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={aktywny}
      className={`min-h-[56px] rounded-2xl border-2 px-4 py-3 text-left text-[15px] transition-all active:scale-[0.97] ${
        aktywny
          ? "border-gold-500 bg-gold-500/10 text-gold-300 shadow-[0_0_20px_rgba(212,168,67,0.15)]"
          : "border-navy-600 bg-navy-850 text-ink-300 hover:border-navy-500"
      } ${className}`}
    >
      {children}
    </button>
  );
}

/** Grupa kafli jednokrotnego wyboru. */
export function KafleRadio<T extends string>({
  opcje,
  wartosc,
  onChange,
  kolumny = 2,
}: {
  opcje: { wartosc: T; label: string; opis?: string }[];
  wartosc: T | undefined;
  onChange: (w: T) => void;
  kolumny?: 2 | 3;
}) {
  return (
    <div className={`grid gap-2.5 ${kolumny === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"}`}>
      {opcje.map((o) => (
        <Kafel key={o.wartosc} aktywny={wartosc === o.wartosc} onClick={() => onChange(o.wartosc)}>
          <div className="font-medium">{o.label}</div>
          {o.opis && <div className="mt-0.5 text-[13px] text-ink-500">{o.opis}</div>}
        </Kafel>
      ))}
    </div>
  );
}

/** Grupa kafli wielokrotnego wyboru. */
export function KafleMulti<T extends string>({
  opcje,
  wartosci,
  onChange,
}: {
  opcje: { wartosc: T; label: string }[];
  wartosci: T[];
  onChange: (w: T[]) => void;
}) {
  const toggle = (w: T) =>
    onChange(wartosci.includes(w) ? wartosci.filter((x) => x !== w) : [...wartosci, w]);
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {opcje.map((o) => (
        <Kafel key={o.wartosc} aktywny={wartosci.includes(o.wartosc)} onClick={() => toggle(o.wartosc)}>
          {o.label}
        </Kafel>
      ))}
    </div>
  );
}

export function TakNie({
  wartosc,
  onChange,
}: {
  wartosc: boolean | undefined;
  onChange: (w: boolean) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <Kafel aktywny={wartosc === true} onClick={() => onChange(true)}>
        Tak
      </Kafel>
      <Kafel aktywny={wartosc === false} onClick={() => onChange(false)}>
        Nie
      </Kafel>
    </div>
  );
}

const STATUS_STYLE: Record<StatusWywiadu, string> = {
  szkic: "bg-ink-700/20 text-ink-300 border-ink-700/40",
  w_trakcie: "bg-sky-500/10 text-sky-300 border-sky-500/30",
  zakonczony: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
  oferta_wyslana: "bg-gold-500/10 text-gold-400 border-gold-500/30",
};

export function BadgeStatusu({ status }: { status: StatusWywiadu }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[status]}`}
    >
      {STATUS_WYWIADU_LABEL[status]}
    </span>
  );
}

/** Zwijana notatka "Dlaczego pytamy" — standard Voltri. */
export function DlaczegoPytamy({ tekst }: { tekst: string }) {
  const [otwarte, setOtwarte] = useState(false);
  return (
    <div className="ukryj-w-trybie-klienta rounded-xl border border-navy-700 bg-navy-900/60">
      <button
        type="button"
        onClick={() => setOtwarte(!otwarte)}
        className="flex min-h-[44px] w-full items-center justify-between px-4 text-sm text-gold-500"
      >
        <span className="font-medium">Dlaczego pytamy?</span>
        <ChevronDown size={18} className={`transition-transform ${otwarte ? "rotate-180" : ""}`} />
      </button>
      {otwarte && (
        <p className="px-4 pb-4 text-sm leading-relaxed text-ink-300">{tekst}</p>
      )}
    </div>
  );
}
