"use client";

import { Przycisk } from "@/components/ui/Podstawowe";
import { getDataSource } from "@/lib/data";
import { czasNagrania } from "@/lib/format";
import type { Wywiad } from "@/lib/types";
import { Loader2, Mic, ShieldCheck, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Nagrywanie rozmowy: zgoda RODO → MediaRecorder (webm/opus) → upload →
// transkrypcja przez /api/transcribe (Whisper, PL).

type Stan = "bezczynny" | "zgoda" | "nagrywa" | "przetwarza";

export function Nagrywanie({
  wywiad,
  onZapisano,
}: {
  wywiad: Wywiad;
  onZapisano: (patch: Partial<Wywiad>) => void;
}) {
  const [stan, setStan] = useState<Stan>("bezczynny");
  const [sekundy, setSekundy] = useState(0);
  const [blad, setBlad] = useState("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      recorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function startNagrywania() {
    setBlad("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";
      const recorder = new MediaRecorder(stream, { mimeType: mime });
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => void zakonczNagranie(stream);
      recorder.start(1000);
      recorderRef.current = recorder;
      setSekundy(0);
      timerRef.current = setInterval(() => setSekundy((s) => s + 1), 1000);
      setStan("nagrywa");
    } catch {
      setBlad("Brak dostępu do mikrofonu. Sprawdź uprawnienia przeglądarki.");
      setStan("bezczynny");
    }
  }

  function stopNagrywania() {
    if (timerRef.current) clearInterval(timerRef.current);
    recorderRef.current?.stop();
  }

  async function zakonczNagranie(stream: MediaStream) {
    stream.getTracks().forEach((t) => t.stop());
    setStan("przetwarza");
    const blob = new Blob(chunksRef.current, { type: "audio/webm" });
    const ds = getDataSource();
    try {
      const plik = await ds.addPlik(
        wywiad.id,
        12,
        blob,
        "nagranie",
        `rozmowa-${new Date().toISOString().slice(0, 16)}.webm`,
        "Nagranie rozmowy z klientem"
      );
      await ds.updateWywiad(wywiad.id, { nagranie_url: plik.url });

      // Transkrypcja (Whisper PL). Bez klucza API route zwraca przykładowy transkrypt.
      const form = new FormData();
      form.append("audio", blob, "rozmowa.webm");
      const res = await fetch("/api/transcribe", { method: "POST", body: form });
      const json = (await res.json()) as { transkrypt?: string; blad?: string };
      const patch: Partial<Wywiad> = { nagranie_url: plik.url };
      if (json.transkrypt) {
        patch.transkrypt = json.transkrypt;
        await ds.updateWywiad(wywiad.id, { transkrypt: json.transkrypt });
      }
      onZapisano(patch);
      setStan("bezczynny");
    } catch {
      setBlad("Nie udało się zapisać nagrania.");
      setStan("bezczynny");
    }
  }

  if (stan === "zgoda") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/90 p-6">
        <div className="w-full max-w-md rounded-3xl border border-navy-700 bg-navy-900 p-6">
          <ShieldCheck size={32} className="text-gold-500" />
          <h3 className="mt-3 text-lg font-semibold">Zgoda na nagrywanie (RODO)</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-300">
            Poinformuj klienta i uzyskaj jego zgodę: rozmowa zostanie nagrana w celu
            przygotowania oferty i dokumentacji doradztwa Voltri. Nagranie i transkrypcja
            będą przechowywane przy wywiadzie, a klient może zażądać ich usunięcia.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Przycisk wariant="kontur" onClick={() => setStan("bezczynny")}>
              Anuluj
            </Przycisk>
            <Przycisk
              onClick={async () => {
                await getDataSource().updateWywiad(wywiad.id, { zgoda_rodo: true });
                onZapisano({ zgoda_rodo: true });
                void startNagrywania();
              }}
            >
              Klient wyraził zgodę
            </Przycisk>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {blad && <span className="max-w-[200px] text-xs text-red-400">{blad}</span>}
      {stan === "nagrywa" ? (
        <button
          onClick={stopNagrywania}
          className="flex min-h-[48px] items-center gap-2 rounded-2xl bg-red-600 px-4 font-mono text-sm text-white"
        >
          <span className="nagrywanie-puls h-2.5 w-2.5 rounded-full bg-white" />
          {czasNagrania(sekundy)}
          <Square size={16} fill="currentColor" />
        </button>
      ) : stan === "przetwarza" ? (
        <div className="flex min-h-[48px] items-center gap-2 rounded-2xl border border-navy-600 px-4 text-sm text-ink-300">
          <Loader2 size={16} className="animate-spin text-gold-500" />
          Transkrypcja…
        </div>
      ) : (
        <button
          onClick={() => (wywiad.zgoda_rodo ? void startNagrywania() : setStan("zgoda"))}
          className="flex min-h-[48px] items-center gap-2 rounded-2xl border border-navy-600 px-4 text-sm text-ink-300 hover:border-gold-500 hover:text-gold-400"
          aria-label="Nagraj rozmowę"
        >
          <Mic size={18} />
          Nagraj rozmowę
        </button>
      )}
    </div>
  );
}
