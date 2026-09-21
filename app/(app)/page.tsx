"use client";

import { PanelNawykow } from "@/components/nawyki/PanelNawykow";
import { useUser } from "@/components/UserContext";
import { getDataSource } from "@/lib/data";
import { dniWstecz } from "@/lib/nawyki";
import type { Nawyk, WpisNawyku } from "@/lib/types";
import { useCallback, useEffect, useState } from "react";

export default function Dashboard() {
  const user = useUser();
  const [nawyki, setNawyki] = useState<Nawyk[]>([]);
  const [wpisy, setWpisy] = useState<WpisNawyku[]>([]);

  const odswiez = useCallback(async () => {
    const ds = getDataSource();
    const dni = dniWstecz(7);
    const [n, w] = await Promise.all([ds.getNawyki(), ds.getWpisyNawykow(dni[0], dni[dni.length - 1])]);
    setNawyki(n);
    setWpisy(w);
  }, []);

  useEffect(() => { void odswiez(); }, [odswiez]);

  async function toggle(nawyk: Nawyk, wykonano: boolean) {
    const dzis = dniWstecz(1)[0];
    await getDataSource().ustawWpisNawyku(nawyk.id, dzis, wykonano);
    await odswiez();
  }

  async function zapisz(data: Omit<Nawyk, "id" | "user_id" | "utworzono">, id?: string) {
    const ds = getDataSource();
    if (id) await ds.updateNawyk(id, data);
    else await ds.createNawyk(data);
    await odswiez();
  }

  async function usun(nawyk: Nawyk) {
    if (window.confirm(`Usunąć nawyk „${nawyk.nazwa}”?`)) {
      await getDataSource().deleteNawyk(nawyk.id);
      await odswiez();
    }
  }

  return (
    <div className="space-y-7">
      <header>
        <p className="text-sm text-ink-500">{new Date().toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Dzień dobry{user ? `, ${user.imie_nazwisko.split(" ")[0]}` : ""} <span aria-hidden="true">👋</span></h1>
      </header>
      <PanelNawykow nawyki={nawyki} wpisy={wpisy} onToggle={toggle} onSave={zapisz} onDelete={usun} />
    </div>
  );
}
