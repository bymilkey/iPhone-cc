"use client";

import { Logo } from "@/components/ui/Logo";
import { Przycisk } from "@/components/ui/Podstawowe";
import { getDataSource } from "@/lib/data";
import { dataPl, godzina } from "@/lib/format";
import { wierszeSekcji } from "@/lib/podglad";
import { SEKCJE } from "@/lib/sekcje";
import { STATUS_WYWIADU_LABEL, TYP_OBIEKTU_LABEL, type DaneSekcji, type Klient, type Wywiad } from "@/lib/types";
import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Eksport wywiadu do PDF: widok zoptymalizowany pod druk (Ctrl+P → PDF).

export default function WywiadPdf() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [wywiad, setWywiad] = useState<Wywiad | null>(null);
  const [klient, setKlient] = useState<Klient | null>(null);

  useEffect(() => {
    void (async () => {
      const ds = getDataSource();
      const w = await ds.getWywiad(id);
      if (!w) {
        router.replace("/");
        return;
      }
      setWywiad(w);
      if (w.klient_id) setKlient(await ds.getKlient(w.klient_id));
    })();
  }, [id, router]);

  if (!wywiad) {
    return <div className="py-20 text-center text-ink-500">Ładowanie…</div>;
  }

  return (
    <div className="space-y-5">
      <div className="no-print flex items-center justify-between">
        <Link
          href={`/wywiad/${id}`}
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

      <div className="rounded-3xl bg-white px-8 py-6 text-[#0a1428] shadow-2xl print:rounded-none print:px-0 print:shadow-none">
        <div className="mb-6 flex items-center justify-between border-b-2 border-[#0a1428] pb-4">
          <div className="flex items-center gap-3">
            <Logo size={36} />
            <div>
              <div className="text-lg font-bold tracking-wide">VOLTRI</div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-[#b98f2f]">
                Wywiad techniczny OZE
              </div>
            </div>
          </div>
          <div className="text-right text-sm">
            <div className="font-mono text-[#b98f2f]">{klient?.numer_vlt ?? "—"}</div>
            <div className="text-[#5a6a8a]">
              {dataPl(wywiad.data_wizyty)}, {godzina(wywiad.data_wizyty)}
            </div>
            <div className="text-xs text-[#8b99b5]">
              Status: {STATUS_WYWIADU_LABEL[wywiad.status]}
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="text-lg font-semibold">{klient?.imie_nazwisko ?? "Klient"}</div>
          <div className="text-sm text-[#5a6a8a]">
            {klient?.adres} {klient && `· ${TYP_OBIEKTU_LABEL[klient.typ_obiektu]}`}
          </div>
          <div className="text-sm text-[#5a6a8a]">
            {klient?.telefon} · {klient?.email}
          </div>
        </div>

        {SEKCJE.map((s) => {
          const wiersze = wierszeSekcji(s.klucz as keyof DaneSekcji, wywiad.dane_sekcji);
          if (wiersze.length === 0) return null;
          return (
            <section key={s.nr} className="mb-5 break-inside-avoid">
              <h2 className="mb-2 border-b border-[#e3e8f2] pb-1 text-sm font-bold uppercase tracking-wide text-[#b98f2f]">
                {s.nr}. {s.tytul}
              </h2>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
                {wiersze.map((w) => (
                  <div key={w.label} className="flex gap-2">
                    <dt className="shrink-0 text-[#8b99b5]">{w.label}:</dt>
                    <dd className="font-medium">{w.wartosc}</dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}

        {wywiad.transkrypt && (
          <section className="mb-5 break-inside-avoid">
            <h2 className="mb-2 border-b border-[#e3e8f2] pb-1 text-sm font-bold uppercase tracking-wide text-[#b98f2f]">
              Transkrypt rozmowy
            </h2>
            <p className="whitespace-pre-wrap text-xs leading-relaxed text-[#5a6a8a]">
              {wywiad.transkrypt}
            </p>
          </section>
        )}

        <p className="mt-8 border-t border-[#e3e8f2] pt-3 text-center text-[10px] text-[#8b99b5]">
          Dokument wygenerowany z aplikacji terenowej Voltri · {dataPl(new Date().toISOString())}
        </p>
      </div>
    </div>
  );
}
