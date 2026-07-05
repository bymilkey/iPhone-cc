"use client";

import { BadgeStatusu, Przycisk } from "@/components/ui/Podstawowe";
import { getDataSource } from "@/lib/data";
import { dataPl, godzina, pln } from "@/lib/format";
import { wierszeSekcji } from "@/lib/podglad";
import { SEKCJE } from "@/lib/sekcje";
import {
  TYP_OBIEKTU_LABEL,
  TYP_ZADANIA_LABEL,
  type Klient,
  type Oferta,
  type Plik,
  type Wywiad,
  type Zadanie,
} from "@/lib/types";
import {
  ArrowLeft,
  ChevronDown,
  FileDown,
  FileSpreadsheet,
  Mail,
  MapPin,
  Mic,
  PenLine,
  Phone,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export default function SzczegolyWywiadu() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [wywiad, setWywiad] = useState<Wywiad | null>(null);
  const [klient, setKlient] = useState<Klient | null>(null);
  const [pliki, setPliki] = useState<Plik[]>([]);
  const [urls, setUrls] = useState<Map<string, string>>(new Map());
  const [zadania, setZadania] = useState<Zadanie[]>([]);
  const [oferty, setOferty] = useState<Oferta[]>([]);
  const [otwartaSekcja, setOtwartaSekcja] = useState<number | null>(null);
  const [podsumowuje, setPodsumowuje] = useState(false);

  const zaladuj = useCallback(async () => {
    const ds = getDataSource();
    const w = await ds.getWywiad(id);
    if (!w) {
      router.replace("/");
      return;
    }
    setWywiad(w);
    if (w.klient_id) setKlient(await ds.getKlient(w.klient_id));
    const p = await ds.getPliki(id);
    setPliki(p);
    const wpisy = await Promise.all(p.map(async (x) => [x.id, await ds.resolveUrl(x)] as const));
    setUrls(new Map(wpisy));
    setZadania((await ds.getZadania()).filter((z) => z.wywiad_id === id));
    setOferty((await ds.getOferty()).filter((o) => o.wywiad_id === id));
  }, [id, router]);

  useEffect(() => {
    void zaladuj();
  }, [zaladuj]);

  async function podsumujAI() {
    if (!wywiad?.transkrypt) return;
    setPodsumowuje(true);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ transkrypt: wywiad.transkrypt }),
      });
      const json = (await res.json()) as { podsumowanie?: string };
      if (json.podsumowanie) {
        await getDataSource().updateWywiad(id, { podsumowanie_ai: json.podsumowanie });
        setWywiad({ ...wywiad, podsumowanie_ai: json.podsumowanie });
      }
    } finally {
      setPodsumowuje(false);
    }
  }

  if (!wywiad) {
    return <div className="py-20 text-center text-ink-500">Ładowanie…</div>;
  }

  const zdjecia = pliki.filter((p) => p.typ === "zdjecie");
  const dokumenty = pliki.filter((p) => p.typ === "dokument");
  const nagrania = pliki.filter((p) => p.typ === "nagranie");

  return (
    <div className="space-y-6">
      <Link
        href="/"
        className="flex min-h-[44px] items-center gap-2 text-sm text-ink-500 hover:text-ink-300"
      >
        <ArrowLeft size={18} />
        Pulpit
      </Link>

      {/* Nagłówek klienta */}
      <div className="rounded-3xl border border-navy-700 bg-navy-900 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold">
                {klient?.imie_nazwisko ?? "Nowy klient (dane w kreatorze)"}
              </h1>
              <BadgeStatusu status={wywiad.status} />
            </div>
            {klient && (
              <div className="mt-2 space-y-1 text-sm text-ink-300">
                <div className="flex items-center gap-2">
                  <MapPin size={15} className="text-ink-700" />
                  {klient.adres} · {TYP_OBIEKTU_LABEL[klient.typ_obiektu]}
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                  <a href={`tel:${klient.telefon}`} className="flex items-center gap-2 text-gold-400">
                    <Phone size={15} />
                    {klient.telefon}
                  </a>
                  <a href={`mailto:${klient.email}`} className="flex items-center gap-2">
                    <Mail size={15} className="text-ink-700" />
                    {klient.email}
                  </a>
                  <span className="font-mono text-xs text-ink-700">{klient.numer_vlt}</span>
                </div>
              </div>
            )}
            <p className="mt-2 font-mono text-xs text-ink-700">
              Wizyta: {dataPl(wywiad.data_wizyty)}, {godzina(wywiad.data_wizyty)}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Przycisk onClick={() => router.push(`/wywiad/${id}/kreator`)}>
              <PenLine size={18} />
              {wywiad.status === "szkic" || wywiad.status === "w_trakcie"
                ? "Kontynuuj wywiad"
                : "Edytuj wywiad"}
            </Przycisk>
            <Przycisk
              wariant="ciemny"
              onClick={() => router.push(`/wywiad/${id}/oferta`)}
            >
              <FileSpreadsheet size={18} />
              {oferty.length > 0 ? "Nowa oferta" : "Generuj ofertę"}
            </Przycisk>
            <Przycisk wariant="kontur" onClick={() => router.push(`/wywiad/${id}/pdf`)}>
              <FileDown size={18} />
              Eksport PDF
            </Przycisk>
          </div>
        </div>
      </div>

      {/* Oferty */}
      {oferty.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Oferty</h2>
          <div className="space-y-2">
            {oferty.map((o) => (
              <Link
                key={o.id}
                href={`/oferta/${o.id}`}
                className="flex items-center justify-between rounded-2xl border border-navy-700 bg-navy-900 p-4 hover:border-gold-500/50"
              >
                <div>
                  <div className="font-mono text-sm text-gold-400">{o.numer}</div>
                  <div className="text-xs text-ink-500">
                    {o.pozycje.length} pozycji · VAT {o.stawka_vat_domyslna}%
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-semibold">{pln(o.suma_brutto)}</div>
                  <div className="text-xs text-ink-500">brutto</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Nagranie i transkrypt */}
      {(nagrania.length > 0 || wywiad.transkrypt) && (
        <section className="rounded-3xl border border-navy-700 bg-navy-900 p-5">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
            <Mic size={18} className="text-gold-500" />
            Nagranie rozmowy
          </h2>
          {nagrania.map(
            (n) =>
              urls.get(n.id) && (
                <audio key={n.id} controls src={urls.get(n.id)} className="mb-3 w-full" />
              )
          )}
          {wywiad.transkrypt && (
            <>
              <h3 className="mb-2 text-sm font-medium text-ink-300">Transkrypt</h3>
              <div className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl bg-navy-950/60 p-4 text-sm leading-relaxed text-ink-300">
                {wywiad.transkrypt}
              </div>
              <div className="mt-4">
                {wywiad.podsumowanie_ai ? (
                  <div className="rounded-xl border border-gold-500/20 bg-gold-500/5 p-4">
                    <div className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gold-400">
                      <Sparkles size={16} />
                      Podsumowanie AI
                    </div>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-300">
                      {wywiad.podsumowanie_ai}
                    </p>
                  </div>
                ) : (
                  <Przycisk wariant="kontur" onClick={() => void podsumujAI()} disabled={podsumowuje}>
                    <Sparkles size={16} />
                    {podsumowuje ? "Analizuję…" : "Podsumuj rozmowę (AI)"}
                  </Przycisk>
                )}
              </div>
            </>
          )}
        </section>
      )}

      {/* Galeria */}
      {zdjecia.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Zdjęcia ({zdjecia.length})</h2>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {zdjecia.map(
              (p) =>
                urls.get(p.id) && (
                  <a key={p.id} href={urls.get(p.id)} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={urls.get(p.id)}
                      alt={p.nazwa}
                      className="aspect-square w-full rounded-xl object-cover"
                    />
                    <span className="mt-1 block truncate text-[11px] text-ink-700">
                      Sekcja {p.sekcja}
                    </span>
                  </a>
                )
            )}
          </div>
        </section>
      )}

      {/* Dokumenty */}
      {dokumenty.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Dokumenty ({dokumenty.length})</h2>
          <ul className="space-y-1.5">
            {dokumenty.map((p) => (
              <li key={p.id}>
                <a
                  href={urls.get(p.id)}
                  download={p.nazwa}
                  className="flex items-center justify-between rounded-xl border border-navy-700 bg-navy-900 px-4 py-3 text-sm hover:border-gold-500/50"
                >
                  <span className="truncate">{p.nazwa}</span>
                  <FileDown size={16} className="text-ink-700" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Dane sekcji */}
      <section>
        <h2 className="mb-3 text-lg font-semibold">Dane wywiadu</h2>
        <div className="space-y-2">
          {SEKCJE.map((s) => {
            const wiersze = wierszeSekcji(s.klucz as keyof typeof wywiad.dane_sekcji, wywiad.dane_sekcji);
            const otwarta = otwartaSekcja === s.nr;
            return (
              <div key={s.nr} className="rounded-2xl border border-navy-700 bg-navy-900">
                <button
                  onClick={() => setOtwartaSekcja(otwarta ? null : s.nr)}
                  className="flex min-h-[52px] w-full items-center justify-between px-4 text-left"
                >
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-xs text-gold-500">{s.nr}</span>
                    <span className="text-sm font-medium">{s.tytul}</span>
                    <span className="text-xs text-ink-700">
                      {wiersze.length > 0 ? `${wiersze.length} pól` : "puste"}
                    </span>
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-ink-700 transition-transform ${otwarta ? "rotate-180" : ""}`}
                  />
                </button>
                {otwarta && wiersze.length > 0 && (
                  <dl className="grid gap-x-6 gap-y-2 border-t border-navy-800 p-4 sm:grid-cols-2">
                    {wiersze.map((w) => (
                      <div key={w.label}>
                        <dt className="text-xs text-ink-700">{w.label}</dt>
                        <dd className="text-sm text-ink-100">{w.wartosc}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {otwarta && wiersze.length === 0 && (
                  <p className="border-t border-navy-800 p-4 text-sm text-ink-700">
                    Sekcja nie została jeszcze wypełniona.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Zadania */}
      {zadania.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Zadania</h2>
          <ul className="space-y-1.5">
            {zadania.map((z) => (
              <li
                key={z.id}
                className="flex items-center gap-3 rounded-xl border border-navy-700 bg-navy-900 px-4 py-3 text-sm"
              >
                <span className="rounded bg-navy-800 px-2 py-0.5 text-xs text-gold-400">
                  {TYP_ZADANIA_LABEL[z.typ]}
                </span>
                <span className={`flex-1 ${z.status === "zrobione" ? "line-through opacity-50" : ""}`}>
                  {z.opis}
                </span>
                <span className="font-mono text-xs text-ink-700">{z.termin}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
