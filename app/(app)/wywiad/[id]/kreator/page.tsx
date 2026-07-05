"use client";

import { Nagrywanie } from "@/components/kreator/Nagrywanie";
import {
  KOMPONENTY_SEKCJI,
  type SekcjaProps,
} from "@/components/kreator/sekcje-formularze";
import { DlaczegoPytamy, Przycisk } from "@/components/ui/Podstawowe";
import { getDataSource } from "@/lib/data";
import {
  czytajSzkicLokalny,
  usunSzkicLokalny,
  zapiszSzkicLokalnie,
} from "@/lib/offline";
import { SEKCJE } from "@/lib/sekcje";
import type { DaneSekcji, Klient, Plik, Wywiad } from "@/lib/types";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CloudUpload,
  FileText,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

// Kreator wywiadu: stepper sekcji 0–12 + ekran podsumowania (krok 13).
// Autozapis po każdej zmianie (localStorage natychmiast, DataSource z debounce).

interface Szkic {
  dane_sekcji: DaneSekcji;
  klient: Partial<Klient>;
  data_wizyty: string;
  zapisano: string;
}

const KROK_PODSUMOWANIE = SEKCJE.length; // 13

export default function KreatorPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [wywiad, setWywiad] = useState<Wywiad | null>(null);
  const [dane, setDane] = useState<DaneSekcji>({});
  const [klient, setKlient] = useState<Partial<Klient>>({});
  const [dataWizyty, setDataWizyty] = useState(new Date().toISOString());
  const [pliki, setPliki] = useState<Plik[]>([]);
  const [krok, setKrok] = useState(0);
  const [trybKlient, setTrybKlient] = useState(false);
  const [zapis, setZapis] = useState<"zapisano" | "zapisywanie" | "offline">("zapisano");
  const [konczy, setKonczy] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const klientIdRef = useRef<string | null>(null);

  // — Wczytanie wywiadu + ewentualnego świeższego szkicu lokalnego —
  useEffect(() => {
    void (async () => {
      const ds = getDataSource();
      const w = await ds.getWywiad(id);
      if (!w) {
        router.replace("/");
        return;
      }
      const szkic = czytajSzkicLokalny<Szkic>(id);
      const uzyjSzkicu = szkic && szkic.zapisano > w.zaktualizowano;
      setWywiad(w);
      klientIdRef.current = w.klient_id;
      setDane(uzyjSzkicu ? szkic.dane_sekcji : w.dane_sekcji);
      setDataWizyty(uzyjSzkicu ? szkic.data_wizyty : w.data_wizyty);
      // Klient: świeższy z pary szkic/DataSource, ale szkic wygrywa też wtedy,
      // gdy DataSource nie ma jeszcze rekordu klienta (dane były tylko lokalne).
      if (szkic?.klient && (uzyjSzkicu || !w.klient_id) && Object.keys(szkic.klient).length > 0) {
        setKlient(szkic.klient);
      } else if (w.klient_id) {
        const k = await ds.getKlient(w.klient_id);
        if (k) setKlient(k);
      }
      setPliki(await ds.getPliki(id));
    })();
  }, [id, router]);

  const odswiezPliki = useCallback(async () => {
    setPliki(await getDataSource().getPliki(id));
  }, [id]);

  // — Autozapis —
  const zaplanujZapis = useCallback(
    (noweDane: DaneSekcji, nowyKlient: Partial<Klient>, nowaData: string) => {
      // 1) natychmiast lokalnie — w terenie nie wolno zgubić wywiadu
      zapiszSzkicLokalnie(id, {
        dane_sekcji: noweDane,
        klient: nowyKlient,
        data_wizyty: nowaData,
        zapisano: new Date().toISOString(),
      } satisfies Szkic);
      // 2) z opóźnieniem do źródła danych — razem z roboczym rekordem klienta,
      //    żeby dane z sekcji 0 nie żyły wyłącznie w szkicu lokalnym
      setZapis("zapisywanie");
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(async () => {
        try {
          const ds = getDataSource();
          let klientId = klientIdRef.current;
          if (Object.values(nowyKlient).some((v) => v)) {
            const zapisany = await ds.upsertKlient({
              ...nowyKlient,
              id: klientId ?? undefined,
            });
            klientIdRef.current = zapisany.id;
            klientId = zapisany.id;
          }
          await ds.updateWywiad(id, {
            dane_sekcji: noweDane,
            data_wizyty: nowaData,
            klient_id: klientId,
            status:
              wywiad?.status === "szkic" && Object.keys(noweDane).length > 0
                ? "w_trakcie"
                : wywiad?.status,
          });
          setZapis(typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "zapisano");
        } catch {
          setZapis("offline");
        }
      }, 600);
    },
    [id, wywiad?.status]
  );

  const ustaw = useCallback<SekcjaProps["ustaw"]>(
    (klucz, patch) => {
      setDane((prev) => {
        const nowe = { ...prev, [klucz]: { ...(prev[klucz] ?? {}), ...patch } };
        zaplanujZapis(nowe, klient, dataWizyty);
        return nowe;
      });
    },
    [klient, dataWizyty, zaplanujZapis]
  );

  const ustawKlienta = useCallback(
    (patch: Partial<Klient>) => {
      setKlient((prev) => {
        const nowy = { ...prev, ...patch };
        zaplanujZapis(dane, nowy, dataWizyty);
        return nowy;
      });
    },
    [dane, dataWizyty, zaplanujZapis]
  );

  const ustawDateWizyty = useCallback(
    (iso: string) => {
      setDataWizyty(iso);
      zaplanujZapis(dane, klient, iso);
    },
    [dane, klient, zaplanujZapis]
  );

  // — Braki (walidacja nieblokująca) —
  const braki: string[] = [];
  if (!klient.imie_nazwisko) braki.push("Dane klienta (sekcja 0)");
  if (!klient.adres) braki.push("Adres inwestycji (sekcja 0)");
  if (!dane.s1?.cele_ranking?.length) braki.push("Ranking celów (sekcja 1)");
  if (!dane.s2?.roczne_kwh && !dane.s2?.sredni_rachunek_pln)
    braki.push("Zużycie energii (sekcja 2)");
  if (!dane.s3?.miejsce_montazu) braki.push("Miejsce montażu (sekcja 3)");
  if (!dane.s4?.przylacze) braki.push("Rodzaj przyłącza (sekcja 4)");
  if (!dane.s10?.numer_ppe) braki.push("Numer PPE (sekcja 10)");
  if (!dane.s12?.ustalenia) braki.push("Ustalenia (sekcja 12)");

  // — Zakończenie wywiadu: klient + lead + zadania —
  async function zakonczWywiad() {
    if (!wywiad) return;
    setKonczy(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const ds = getDataSource();
    const zapisanyKlient = await ds.upsertKlient({
      ...klient,
      id: klientIdRef.current ?? wywiad.klient_id ?? klient.id,
    });
    let leadId = wywiad.lead_id;
    if (!leadId) {
      const lead = await ds.upsertLead({
        klient_id: zapisanyKlient.id,
        status: "wywiad",
        zrodlo: "Wywiad terenowy",
      });
      leadId = lead.id;
    }
    await ds.updateWywiad(wywiad.id, {
      dane_sekcji: dane,
      data_wizyty: dataWizyty,
      klient_id: zapisanyKlient.id,
      lead_id: leadId,
      status: "zakonczony",
    });
    // Zadania follow-up z sekcji 12
    const termin =
      dane.s12?.termin_oferty ?? new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
    for (const typ of dane.s12?.zadania_followup ?? []) {
      await ds.createZadanie({
        wywiad_id: wywiad.id,
        handlowiec_id: wywiad.handlowiec_id,
        typ,
        opis: `${zapisanyKlient.imie_nazwisko || "Klient"} — follow-up po wywiadzie`,
        termin,
        status: "otwarte",
      });
    }
    usunSzkicLokalny(wywiad.id);
    router.push(`/wywiad/${wywiad.id}?zakonczono=1`);
  }

  if (!wywiad) {
    return <div className="py-20 text-center text-ink-500">Ładowanie wywiadu…</div>;
  }

  const naPodsumowaniu = krok === KROK_PODSUMOWANIE;
  const sekcja = naPodsumowaniu ? null : SEKCJE[krok];
  const SekcjaKomponent = naPodsumowaniu ? null : KOMPONENTY_SEKCJI[krok];
  const postep = Math.round((krok / KROK_PODSUMOWANIE) * 100);

  return (
    <div className={trybKlient ? "tryb-klient" : ""}>
      {/* Pasek narzędzi kreatora */}
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/wywiad/${wywiad.id}`}
          className="flex min-h-[44px] items-center gap-2 text-sm text-ink-500 hover:text-ink-300"
        >
          <ArrowLeft size={18} />
          Zapisz i wyjdź
        </Link>
        <div className="flex items-center gap-2">
          <span
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${
              zapis === "zapisano"
                ? "bg-emerald-500/10 text-emerald-300"
                : zapis === "offline"
                  ? "bg-amber-500/10 text-amber-300"
                  : "bg-navy-800 text-ink-500"
            }`}
          >
            {zapis === "zapisano" ? (
              <>
                <Check size={14} /> Zapisano
              </>
            ) : zapis === "offline" ? (
              <>
                <CloudUpload size={14} /> Offline — zapis lokalny
              </>
            ) : (
              "Zapisywanie…"
            )}
          </span>
          <Nagrywanie
            wywiad={wywiad}
            onZapisano={(patch) => setWywiad((w) => (w ? { ...w, ...patch } : w))}
          />
          <button
            onClick={() => setTrybKlient(!trybKlient)}
            aria-pressed={trybKlient}
            className={`flex min-h-[48px] items-center gap-2 rounded-2xl border px-4 text-sm transition-colors ${
              trybKlient
                ? "border-gold-500 bg-gold-500/10 text-gold-400"
                : "border-navy-600 text-ink-300 hover:border-gold-500"
            }`}
          >
            <Users size={18} />
            {trybKlient ? "Tryb z klientem: WŁ" : "Tryb z klientem"}
          </button>
        </div>
      </div>

      {/* Pasek postępu */}
      <div className="mb-2 h-2 overflow-hidden rounded-full bg-navy-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-400 transition-all duration-300"
          style={{ width: `${postep}%` }}
        />
      </div>
      <div className="ukryj-w-trybie-klienta mb-5 flex gap-1.5 overflow-x-auto pb-2">
        {SEKCJE.map((s) => (
          <button
            key={s.nr}
            onClick={() => setKrok(s.nr)}
            className={`shrink-0 rounded-lg px-2.5 py-1.5 font-mono text-xs transition-colors ${
              krok === s.nr
                ? "bg-gold-500 text-navy-950"
                : "bg-navy-800 text-ink-500 hover:text-ink-300"
            }`}
            title={s.tytul}
          >
            {s.nr}
          </button>
        ))}
        <button
          onClick={() => setKrok(KROK_PODSUMOWANIE)}
          className={`shrink-0 rounded-lg px-2.5 py-1.5 font-mono text-xs ${
            naPodsumowaniu ? "bg-gold-500 text-navy-950" : "bg-navy-800 text-ink-500"
          }`}
        >
          <FileText size={14} />
        </button>
      </div>

      {/* Treść kroku */}
      {sekcja && SekcjaKomponent ? (
        <div key={krok} className="sekcja-wjazd space-y-5">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-sm text-gold-500">
                {sekcja.nr}/{SEKCJE.length - 1}
              </span>
              <span
                className={`rounded px-2 py-0.5 text-[11px] font-semibold tracking-wide ${
                  sekcja.tag === "KLIENT"
                    ? "bg-gold-500/15 text-gold-400"
                    : sekcja.tag === "DORADCA"
                      ? "bg-sky-500/15 text-sky-300"
                      : "bg-purple-500/15 text-purple-300"
                }`}
              >
                [{sekcja.tag}]
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-semibold">{sekcja.tytul}</h1>
          </div>
          <DlaczegoPytamy tekst={sekcja.dlaczego} />
          <SekcjaKomponent
            dane={dane}
            ustaw={ustaw}
            wywiadId={wywiad.id}
            dataWizyty={dataWizyty}
            ustawDateWizyty={ustawDateWizyty}
            pliki={pliki}
            odswiezPliki={() => void odswiezPliki()}
            klient={klient}
            ustawKlienta={ustawKlienta}
          />
        </div>
      ) : (
        /* Ekran podsumowania */
        <div className="sekcja-wjazd space-y-6">
          <h1 className="text-2xl font-semibold">Podsumowanie wywiadu</h1>
          <div className="rounded-2xl border border-navy-700 bg-navy-900 p-5">
            <div className="text-lg font-medium">{klient.imie_nazwisko || "Klient bez nazwy"}</div>
            <div className="text-sm text-ink-500">{klient.adres || "brak adresu"}</div>
            <div className="mt-3 grid grid-cols-2 gap-3 font-mono text-sm sm:grid-cols-4">
              <div>
                <div className="text-xs text-ink-700">Zużycie roczne</div>
                {dane.s2?.roczne_kwh ? `${dane.s2.roczne_kwh} kWh` : "—"}
              </div>
              <div>
                <div className="text-xs text-ink-700">Oczek. moc PV</div>
                {dane.s8?.oczekiwana_moc_kwp ? `${dane.s8.oczekiwana_moc_kwp} kWp` : "auto"}
              </div>
              <div>
                <div className="text-xs text-ink-700">Magazyn</div>
                {dane.s5?.zainteresowanie === "tak"
                  ? `${dane.s5?.pojemnosc_kwh ?? "?"} kWh`
                  : dane.s5?.zainteresowanie === "do_rozwazenia"
                    ? "do rozważenia"
                    : "nie"}
              </div>
              <div>
                <div className="text-xs text-ink-700">Backup</div>
                {dane.s5?.backup === "caly_dom"
                  ? "cały dom"
                  : dane.s5?.backup === "wydzielone_obwody"
                    ? "obwody"
                    : "—"}
              </div>
            </div>
          </div>

          {braki.length > 0 && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-amber-300">
                <X size={16} />
                Braki do uzupełnienia ({braki.length}) — możesz mimo to zakończyć
              </div>
              <ul className="list-disc space-y-0.5 pl-5 text-sm text-ink-300">
                {braki.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-2xl border border-navy-700 bg-navy-900 p-4 font-mono text-sm text-ink-300">
            {pliki.filter((p) => p.typ === "zdjecie").length} zdjęć ·{" "}
            {pliki.filter((p) => p.typ === "dokument").length} dokumentów ·{" "}
            {wywiad.transkrypt ? "transkrypt rozmowy ✓" : "bez nagrania"}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Przycisk
              onClick={() => void zakonczWywiad()}
              disabled={konczy}
              className="flex-1 !min-h-[56px] text-base"
            >
              <Check size={20} />
              {konczy ? "Zapisywanie…" : "Zakończ wywiad i zapisz"}
            </Przycisk>
          </div>
          <p className="text-center text-xs text-ink-700">
            Po zapisie: aktualizacja leada, utworzenie zadań follow-up i możliwość
            wygenerowania oferty.
          </p>
        </div>
      )}

      {/* Nawigacja kroków */}
      <div className="no-print mt-8 flex items-center justify-between gap-3 border-t border-navy-800 pt-5">
        <Przycisk wariant="kontur" onClick={() => setKrok(Math.max(0, krok - 1))} disabled={krok === 0}>
          <ArrowLeft size={18} />
          Wstecz
        </Przycisk>
        {!naPodsumowaniu && (
          <Przycisk onClick={() => setKrok(krok + 1)}>
            {krok === KROK_PODSUMOWANIE - 1 ? "Podsumowanie" : "Dalej"}
            <ArrowRight size={18} />
          </Przycisk>
        )}
      </div>
    </div>
  );
}
