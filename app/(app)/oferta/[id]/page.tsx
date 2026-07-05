"use client";

import { Logo } from "@/components/ui/Logo";
import { Przycisk } from "@/components/ui/Podstawowe";
import { getDataSource } from "@/lib/data";
import { dataPl, liczba, pln } from "@/lib/format";
import type { Klient, Oferta, Profil } from "@/lib/types";
import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Podgląd zapisanej oferty w stylu Voltri (granat/złoto) — gotowy do
// wydruku / zapisu jako PDF (Ctrl+P → zapisz jako PDF).

export default function PodgladOferty() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [oferta, setOferta] = useState<Oferta | null>(null);
  const [klient, setKlient] = useState<Klient | null>(null);
  const [handlowiec, setHandlowiec] = useState<Profil | null>(null);

  useEffect(() => {
    void (async () => {
      const ds = getDataSource();
      const o = await ds.getOferta(id);
      if (!o) {
        router.replace("/");
        return;
      }
      setOferta(o);
      setKlient(await ds.getKlient(o.klient_id));
      setHandlowiec(await ds.currentUser());
    })();
  }, [id, router]);

  if (!oferta) {
    return <div className="py-20 text-center text-ink-500">Ładowanie oferty…</div>;
  }

  return (
    <div className="space-y-5">
      <div className="no-print flex items-center justify-between">
        <Link
          href={`/wywiad/${oferta.wywiad_id}`}
          className="flex min-h-[44px] items-center gap-2 text-sm text-ink-500 hover:text-ink-300"
        >
          <ArrowLeft size={18} />
          Wywiad
        </Link>
        <Przycisk onClick={() => window.print()}>
          <Printer size={18} />
          Drukuj / zapisz PDF
        </Przycisk>
      </div>

      {/* Dokument oferty */}
      <div className="overflow-hidden rounded-3xl bg-white text-[#0a1428] shadow-2xl print:rounded-none print:shadow-none">
        {/* Nagłówek granat/złoto */}
        <div className="flex items-center justify-between bg-[#0a1428] px-8 py-6 print:bg-[#0a1428]">
          <div className="flex items-center gap-3">
            <Logo size={40} />
            <div>
              <div className="text-xl font-bold tracking-wide text-white">VOLTRI</div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-[#d4a843]">
                Energia pod kontrolą
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase tracking-wider text-[#8b99b5]">Oferta</div>
            <div className="font-mono text-lg font-semibold text-[#e8c468]">{oferta.numer}</div>
            <div className="text-xs text-[#8b99b5]">{dataPl(oferta.utworzono)}</div>
          </div>
        </div>
        <div className="h-1 bg-gradient-to-r from-[#b98f2f] via-[#e8c468] to-[#b98f2f]" />

        <div className="px-8 py-6">
          {/* Strony */}
          <div className="mb-8 grid gap-6 sm:grid-cols-2">
            <div>
              <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#b98f2f]">
                Dla
              </div>
              <div className="font-semibold">{klient?.imie_nazwisko}</div>
              <div className="text-sm text-[#5a6a8a]">{klient?.adres}</div>
              <div className="text-sm text-[#5a6a8a]">
                {klient?.telefon} · {klient?.email}
              </div>
              <div className="font-mono text-xs text-[#8b99b5]">{klient?.numer_vlt}</div>
            </div>
            <div className="sm:text-right">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#b98f2f]">
                Doradca
              </div>
              <div className="font-semibold">{handlowiec?.imie_nazwisko}</div>
              <div className="text-sm text-[#5a6a8a]">{handlowiec?.email}</div>
              <div className="text-sm text-[#5a6a8a]">{handlowiec?.telefon}</div>
            </div>
          </div>

          {/* Tabela netto / VAT / brutto */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b-2 border-[#0a1428] text-left text-xs uppercase tracking-wide text-[#5a6a8a]">
                  <th className="py-2 pr-3">Pozycja</th>
                  <th className="px-3 py-2 text-right">Ilość</th>
                  <th className="px-3 py-2 text-right">Netto</th>
                  <th className="px-3 py-2 text-right">VAT</th>
                  <th className="py-2 pl-3 text-right">Brutto</th>
                </tr>
              </thead>
              <tbody>
                {oferta.pozycje.map((p, i) => (
                  <tr key={i} className="border-b border-[#e3e8f2]">
                    <td className="py-2.5 pr-3">{p.nazwa}</td>
                    <td className="px-3 py-2.5 text-right font-mono">{liczba(p.ilosc, 0)}</td>
                    <td className="px-3 py-2.5 text-right font-mono">{pln(p.wartosc_netto)}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-[#5a6a8a]">
                      {p.stawka_vat}% · {pln(p.kwota_vat)}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono font-medium">
                      {pln(p.wartosc_brutto)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Sumy */}
          <div className="mt-5 flex justify-end">
            <div className="w-full max-w-xs space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-[#5a6a8a]">Razem netto</span>
                <span className="font-mono">{pln(oferta.suma_netto)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#5a6a8a]">VAT</span>
                <span className="font-mono">{pln(oferta.suma_vat)}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#0a1428] px-4 py-3 text-white">
                <span className="font-medium">Razem brutto</span>
                <span className="font-mono text-lg font-semibold text-[#e8c468]">
                  {pln(oferta.suma_brutto)}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-8 border-t border-[#e3e8f2] pt-4 text-xs leading-relaxed text-[#8b99b5]">
            Oferta ważna 30 dni od daty wystawienia. Stawka VAT {oferta.stawka_vat_domyslna}%
            {oferta.stawka_vat_domyslna === 8
              ? " — instalacja na budynku mieszkalnym (art. 41 ust. 12 ustawy o VAT)."
              : " — obiekt niemieszkalny."}{" "}
            Ceny obejmują dostawę, montaż, uruchomienie oraz zgłoszenie instalacji do OSD.
            Voltri Sp. z o.o. · ul. Elektryczna 4, 15-080 Białystok · NIP 542-000-00-00
          </p>
        </div>
      </div>
    </div>
  );
}
