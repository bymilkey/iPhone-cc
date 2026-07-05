"use client";

import { Przycisk } from "@/components/ui/Podstawowe";
import { getDataSource } from "@/lib/data";
import { pln } from "@/lib/format";
import { dobierzPozycje, przeliczPozycje, stawkaVatDlaObiektu, sumyOferty } from "@/lib/oferta";
import { PRODUKTY } from "@/lib/produkty";
import type { Klient, PozycjaOferty, Wywiad } from "@/lib/types";
import { ArrowLeft, Plus, Send, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Generowanie oferty z danych wywiadu: automatyczny dobór produktów,
// edytowalne pozycje, kolumny netto / VAT / brutto (8% lub 23%).

export default function GenerowanieOferty() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [wywiad, setWywiad] = useState<Wywiad | null>(null);
  const [klient, setKlient] = useState<Klient | null>(null);
  const [pozycje, setPozycje] = useState<PozycjaOferty[]>([]);
  const [dodawanyProdukt, setDodawanyProdukt] = useState(PRODUKTY[0].id);
  const [zapisuje, setZapisuje] = useState(false);
  const [blad, setBlad] = useState("");

  useEffect(() => {
    void (async () => {
      const ds = getDataSource();
      const w = await ds.getWywiad(id);
      if (!w) {
        router.replace("/");
        return;
      }
      setWywiad(w);
      const k = w.klient_id ? await ds.getKlient(w.klient_id) : null;
      setKlient(k);
      setPozycje(dobierzPozycje(w, k));
    })();
  }, [id, router]);

  if (!wywiad) {
    return <div className="py-20 text-center text-ink-500">Przygotowuję ofertę…</div>;
  }

  const stawka = stawkaVatDlaObiektu(klient);
  const sumy = sumyOferty(pozycje);

  function zmienIlosc(i: number, ilosc: number) {
    setPozycje((prev) =>
      prev.map((p, idx) => (idx === i ? przeliczPozycje({ ...p, ilosc }) : p))
    );
  }

  function zmienStawke(i: number, s: 8 | 23) {
    setPozycje((prev) =>
      prev.map((p, idx) => (idx === i ? przeliczPozycje({ ...p, stawka_vat: s }) : p))
    );
  }

  function dodajProdukt() {
    const produkt = PRODUKTY.find((p) => p.id === dodawanyProdukt);
    if (!produkt) return;
    setPozycje((prev) => [
      ...prev,
      przeliczPozycje({
        produkt_id: produkt.id,
        nazwa: produkt.nazwa,
        ilosc: 1,
        cena_netto: produkt.cena_netto,
        wartosc_netto: 0,
        stawka_vat: stawka,
        kwota_vat: 0,
        wartosc_brutto: 0,
      }),
    ]);
  }

  async function zapiszOferte() {
    if (!wywiad) return;
    setBlad("");
    if (!wywiad.klient_id || !klient) {
      setBlad("Wywiad nie ma przypisanego klienta — uzupełnij dane w kreatorze (sekcja 0) i zakończ wywiad.");
      return;
    }
    setZapisuje(true);
    const ds = getDataSource();
    const oferta = await ds.createOferta({
      wywiad_id: wywiad.id,
      klient_id: wywiad.klient_id,
      handlowiec_id: wywiad.handlowiec_id,
      pozycje,
      ...sumy,
      stawka_vat_domyslna: stawka,
      status: "wyslana",
    });
    await ds.updateWywiad(wywiad.id, { status: "oferta_wyslana" });
    if (wywiad.lead_id) {
      await ds.upsertLead({
        id: wywiad.lead_id,
        status: "oferta",
        wartosc_szacowana: sumy.suma_brutto,
      });
    }
    router.push(`/oferta/${oferta.id}`);
  }

  return (
    <div className="space-y-6">
      <Link
        href={`/wywiad/${id}`}
        className="flex min-h-[44px] items-center gap-2 text-sm text-ink-500 hover:text-ink-300"
      >
        <ArrowLeft size={18} />
        Szczegóły wywiadu
      </Link>

      <div>
        <h1 className="text-2xl font-semibold">Nowa oferta</h1>
        <p className="mt-1 text-sm text-ink-500">
          {klient ? (
            <>
              {klient.imie_nazwisko} · {klient.adres} · VAT{" "}
              <span className="font-mono text-gold-400">{stawka}%</span>{" "}
              {stawka === 8 ? "(budynek mieszkalny)" : "(obiekt komercyjny / pozostałe)"}
            </>
          ) : (
            "Brak klienta — dobór na podstawie danych wywiadu"
          )}
        </p>
      </div>

      {/* Tabela pozycji */}
      <div className="overflow-x-auto rounded-2xl border border-navy-700">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-navy-700 bg-navy-900 text-left text-xs uppercase tracking-wide text-ink-500">
              <th className="px-4 py-3">Pozycja</th>
              <th className="px-3 py-3 text-right">Ilość</th>
              <th className="px-3 py-3 text-right">Cena netto</th>
              <th className="px-3 py-3 text-right">Netto</th>
              <th className="px-3 py-3 text-right">VAT</th>
              <th className="px-3 py-3 text-right">Brutto</th>
              <th className="px-2 py-3" />
            </tr>
          </thead>
          <tbody className="font-mono">
            {pozycje.map((p, i) => (
              <tr key={`${p.produkt_id}-${i}`} className="border-b border-navy-800 bg-navy-950/50">
                <td className="px-4 py-2.5 font-sans">{p.nazwa}</td>
                <td className="px-3 py-2.5 text-right">
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={p.ilosc}
                    onChange={(e) => zmienIlosc(i, parseFloat(e.target.value) || 0)}
                    className="w-20 rounded-lg border border-navy-600 bg-navy-850 px-2 py-1.5 text-right focus:border-gold-500 focus:outline-none"
                  />
                </td>
                <td className="px-3 py-2.5 text-right text-ink-500">{pln(p.cena_netto)}</td>
                <td className="px-3 py-2.5 text-right">{pln(p.wartosc_netto)}</td>
                <td className="px-3 py-2.5 text-right">
                  <button
                    onClick={() => zmienStawke(i, p.stawka_vat === 8 ? 23 : 8)}
                    className="rounded-lg border border-navy-600 px-2 py-1 text-xs hover:border-gold-500"
                    title="Przełącz stawkę VAT"
                  >
                    {p.stawka_vat}%
                  </button>{" "}
                  <span className="text-ink-500">{pln(p.kwota_vat)}</span>
                </td>
                <td className="px-3 py-2.5 text-right font-semibold">{pln(p.wartosc_brutto)}</td>
                <td className="px-2 py-2.5">
                  <button
                    onClick={() => setPozycje((prev) => prev.filter((_, idx) => idx !== i))}
                    className="p-2 text-red-400/70 hover:text-red-400"
                    aria-label="Usuń pozycję"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-navy-900 font-mono text-base">
              <td className="px-4 py-3 font-sans font-medium" colSpan={3}>
                Razem
              </td>
              <td className="px-3 py-3 text-right">{pln(sumy.suma_netto)}</td>
              <td className="px-3 py-3 text-right text-ink-500">{pln(sumy.suma_vat)}</td>
              <td className="px-3 py-3 text-right font-semibold text-gold-400">
                {pln(sumy.suma_brutto)}
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Dodawanie pozycji */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <select
          value={dodawanyProdukt}
          onChange={(e) => setDodawanyProdukt(e.target.value)}
          className="min-h-[48px] flex-1 rounded-xl border border-navy-600 bg-navy-850 px-4 text-[15px] text-ink-100 focus:border-gold-500 focus:outline-none"
        >
          {PRODUKTY.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nazwa} — {pln(p.cena_netto)} netto / {p.jednostka}
            </option>
          ))}
        </select>
        <Przycisk wariant="ciemny" onClick={dodajProdukt}>
          <Plus size={18} />
          Dodaj pozycję
        </Przycisk>
      </div>

      {blad && <p className="text-sm text-red-400">{blad}</p>}

      <div className="flex justify-end border-t border-navy-800 pt-5">
        <Przycisk
          onClick={() => void zapiszOferte()}
          disabled={zapisuje || pozycje.length === 0}
          className="!min-h-[56px] px-8 text-base"
        >
          <Send size={18} />
          {zapisuje ? "Zapisywanie…" : "Zapisz ofertę i oznacz jako wysłaną"}
        </Przycisk>
      </div>
    </div>
  );
}
