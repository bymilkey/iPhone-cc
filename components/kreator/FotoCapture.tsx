"use client";

import { getDataSource } from "@/lib/data";
import type { Plik } from "@/lib/types";
import { Camera, FileText, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Robienie zdjęć aparatem (input capture) i upload dokumentów,
// przypięte do konkretnej sekcji wywiadu.

function useMiniatury(pliki: Plik[]) {
  const [urls, setUrls] = useState<Map<string, string>>(new Map());
  useEffect(() => {
    let aktywne = true;
    void (async () => {
      const ds = getDataSource();
      const wpisy = await Promise.all(
        pliki.map(async (p) => [p.id, await ds.resolveUrl(p)] as const)
      );
      if (aktywne) setUrls(new Map(wpisy));
    })();
    return () => {
      aktywne = false;
    };
  }, [pliki]);
  return urls;
}

export function FotoCapture({
  wywiadId,
  sekcja,
  podpowiedzi,
  pliki,
  onChange,
}: {
  wywiadId: string;
  sekcja: number;
  podpowiedzi: string[];
  pliki: Plik[];
  onChange: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [zapisuje, setZapisuje] = useState(false);
  const zdjecia = pliki.filter((p) => p.sekcja === sekcja && p.typ === "zdjecie");
  const urls = useMiniatury(zdjecia);

  async function dodaj(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    setZapisuje(true);
    const ds = getDataSource();
    for (const file of Array.from(files)) {
      await ds.addPlik(wywiadId, sekcja, file, "zdjecie", file.name, `Sekcja ${sekcja}`);
    }
    setZapisuje(false);
    e.target.value = "";
    onChange();
  }

  return (
    <div className="rounded-2xl border border-navy-700 bg-navy-900/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 font-medium text-ink-100">
            <Camera size={18} className="text-gold-500" />
            Zdjęcia ({zdjecia.length})
          </div>
          <ul className="mt-2 list-disc space-y-0.5 pl-5 text-[13px] text-ink-500">
            {podpowiedzi.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={zapisuje}
          className="flex min-h-[56px] min-w-[56px] items-center justify-center rounded-2xl bg-gold-500 text-navy-950 transition-transform hover:bg-gold-400 active:scale-95 disabled:opacity-50"
          aria-label="Zrób zdjęcie"
        >
          <Camera size={26} />
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        className="hidden"
        onChange={dodaj}
      />
      {zdjecia.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {zdjecia.map((p) => (
            <div key={p.id} className="group relative aspect-square overflow-hidden rounded-xl bg-navy-800">
              {urls.get(p.id) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={urls.get(p.id)}
                  alt={p.nazwa}
                  className="h-full w-full object-cover"
                />
              )}
              <button
                type="button"
                aria-label="Usuń zdjęcie"
                onClick={async () => {
                  await getDataSource().deletePlik(p.id);
                  onChange();
                }}
                className="absolute right-1 top-1 rounded-lg bg-navy-950/80 p-2 text-red-400"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function DocUpload({
  wywiadId,
  sekcja,
  podpowiedzi,
  pliki,
  onChange,
}: {
  wywiadId: string;
  sekcja: number;
  podpowiedzi: string[];
  pliki: Plik[];
  onChange: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [zapisuje, setZapisuje] = useState(false);
  const dokumenty = pliki.filter((p) => p.sekcja === sekcja && p.typ === "dokument");

  async function dodaj(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    setZapisuje(true);
    const ds = getDataSource();
    for (const file of Array.from(files)) {
      await ds.addPlik(wywiadId, sekcja, file, "dokument", file.name, `Sekcja ${sekcja}`);
    }
    setZapisuje(false);
    e.target.value = "";
    onChange();
  }

  return (
    <div className="rounded-2xl border border-navy-700 bg-navy-900/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 font-medium text-ink-100">
            <FileText size={18} className="text-gold-500" />
            Dokumenty ({dokumenty.length})
          </div>
          <ul className="mt-2 list-disc space-y-0.5 pl-5 text-[13px] text-ink-500">
            {podpowiedzi.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={zapisuje}
          className="flex min-h-[56px] min-w-[56px] items-center justify-center rounded-2xl border-2 border-gold-500 text-gold-400 transition-transform hover:bg-gold-500/10 active:scale-95 disabled:opacity-50"
          aria-label="Dodaj dokument"
        >
          <Upload size={24} />
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
        multiple
        className="hidden"
        onChange={dodaj}
      />
      {dokumenty.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {dokumenty.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between rounded-xl bg-navy-850 px-3 py-2 text-sm"
            >
              <span className="truncate">{p.nazwa}</span>
              <button
                type="button"
                aria-label="Usuń dokument"
                onClick={async () => {
                  await getDataSource().deletePlik(p.id);
                  onChange();
                }}
                className="ml-2 p-2 text-red-400"
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
