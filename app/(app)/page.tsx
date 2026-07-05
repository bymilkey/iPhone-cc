"use client";

import { Kalendarz } from "@/components/dashboard/Kalendarz";
import { KartyStatystyk } from "@/components/dashboard/KartyStatystyk";
import { ListaWywiadow } from "@/components/dashboard/ListaWywiadow";
import { Zadania } from "@/components/dashboard/Zadania";
import { getDataSource } from "@/lib/data";
import type { Klient, Wywiad, Zadanie } from "@/lib/types";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useUser } from "@/components/UserContext";

export default function Dashboard() {
  const router = useRouter();
  const user = useUser();
  const [wywiady, setWywiady] = useState<Wywiad[]>([]);
  const [klienci, setKlienci] = useState<Map<string, Klient>>(new Map());
  const [zadania, setZadania] = useState<Zadanie[]>([]);
  const [tworzy, setTworzy] = useState(false);

  const odswiez = useCallback(async () => {
    const ds = getDataSource();
    const [w, k, z] = await Promise.all([ds.getWywiady(), ds.getKlienci(), ds.getZadania()]);
    setWywiady(w);
    setKlienci(new Map(k.map((x) => [x.id, x])));
    setZadania(z);
  }, []);

  useEffect(() => {
    void odswiez();
  }, [odswiez]);

  async function nowyWywiad() {
    setTworzy(true);
    const wywiad = await getDataSource().createWywiad();
    router.push(`/wywiad/${wywiad.id}/kreator`);
  }

  async function przelaczZadanie(z: Zadanie) {
    await getDataSource().updateZadanie(z.id, {
      status: z.status === "otwarte" ? "zrobione" : "otwarte",
    });
    void odswiez();
  }

  const wywiadyMapa = new Map(wywiady.map((w) => [w.id, w]));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">
            Dzień dobry{user ? `, ${user.imie_nazwisko.split(" ")[0]}` : ""}
          </h1>
          <p className="text-sm text-ink-500">
            {new Date().toLocaleDateString("pl-PL", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </p>
        </div>
        <button
          onClick={nowyWywiad}
          disabled={tworzy}
          className="flex min-h-[56px] items-center gap-2 rounded-2xl bg-gold-500 px-6 text-lg font-semibold text-navy-950 shadow-[0_8px_30px_rgba(212,168,67,0.25)] transition-transform hover:bg-gold-400 active:scale-[0.97] disabled:opacity-50"
        >
          <Plus size={24} strokeWidth={2.5} />
          {tworzy ? "Tworzenie…" : "Nowy wywiad"}
        </button>
      </div>

      <KartyStatystyk wywiady={wywiady} zadania={zadania} />

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <ListaWywiadow wywiady={wywiady} klienci={klienci} />
        <div className="space-y-8">
          <Kalendarz wywiady={wywiady} klienci={klienci} />
          <Zadania
            zadania={zadania}
            wywiady={wywiadyMapa}
            klienci={klienci}
            onToggle={przelaczZadanie}
          />
        </div>
      </div>
    </div>
  );
}
