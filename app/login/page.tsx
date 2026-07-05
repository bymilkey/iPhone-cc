"use client";

import { LogoZNapisem } from "@/components/ui/Logo";
import { Input, Pole, Przycisk } from "@/components/ui/Podstawowe";
import { getDataSource } from "@/lib/data";
import { LogIn } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [haslo, setHaslo] = useState("");
  const [blad, setBlad] = useState("");
  const [laduje, setLaduje] = useState(false);

  async function zaloguj(e: React.FormEvent) {
    e.preventDefault();
    setBlad("");
    setLaduje(true);
    const profil = await getDataSource().login(email, haslo);
    setLaduje(false);
    if (!profil) {
      setBlad("Nieprawidłowy e-mail lub hasło.");
      return;
    }
    router.replace("/");
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[radial-gradient(ellipse_at_top,#122242_0%,#050b18_65%)] p-6">
      <div className="w-full max-w-sm">
        <div className="mb-10 flex justify-center">
          <LogoZNapisem />
        </div>
        <form
          onSubmit={zaloguj}
          className="space-y-5 rounded-3xl border border-navy-700 bg-navy-900/80 p-6 shadow-2xl"
        >
          <h1 className="text-xl font-semibold">Logowanie doradcy</h1>
          <Pole label="Adres e-mail">
            <Input
              type="email"
              autoComplete="email"
              placeholder="imie.nazwisko@voltri.pl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Pole>
          <Pole label="Hasło">
            <Input
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={haslo}
              onChange={(e) => setHaslo(e.target.value)}
              required
            />
          </Pole>
          {blad && <p className="text-sm text-red-400">{blad}</p>}
          <Przycisk type="submit" disabled={laduje} className="w-full">
            <LogIn size={18} />
            {laduje ? "Logowanie…" : "Zaloguj się"}
          </Przycisk>
          <div className="rounded-xl bg-navy-850 p-3 text-xs leading-relaxed text-ink-500">
            Konta demo (hasło: <span className="font-mono text-ink-300">voltri2026</span>):
            <button
              type="button"
              className="mt-1 block text-gold-500 underline-offset-2 hover:underline"
              onClick={() => {
                setEmail("m.zawadzki@voltri.pl");
                setHaslo("voltri2026");
              }}
            >
              m.zawadzki@voltri.pl — doradca
            </button>
            <button
              type="button"
              className="block text-gold-500 underline-offset-2 hover:underline"
              onClick={() => {
                setEmail("a.kalinowska@voltri.pl");
                setHaslo("voltri2026");
              }}
            >
              a.kalinowska@voltri.pl — doradca
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
