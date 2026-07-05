"use client";

import { LogoZNapisem } from "@/components/ui/Logo";
import { getDataSource } from "@/lib/data";
import type { Profil } from "@/lib/types";
import { LogOut } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { UserContext } from "@/components/UserContext";

// Layout chronionej części aplikacji: guard sesji + górna belka.

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<Profil | null>(null);
  const [sprawdzono, setSprawdzono] = useState(false);

  useEffect(() => {
    void getDataSource()
      .currentUser()
      .then((u) => {
        if (!u) {
          router.replace("/login");
        } else {
          setUser(u);
        }
        setSprawdzono(true);
      });
  }, [router, pathname]);

  if (!sprawdzono || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-ink-500">
        Ładowanie…
      </div>
    );
  }

  return (
    <UserContext.Provider value={user}>
      <div className="min-h-dvh">
        <header className="no-print sticky top-0 z-30 border-b border-navy-800 bg-navy-950/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
            <button onClick={() => router.push("/")} aria-label="Pulpit">
              <LogoZNapisem />
            </button>
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <div className="text-sm font-medium">{user.imie_nazwisko}</div>
                <div className="text-xs text-ink-500">
                  {user.rola === "admin" ? "Administrator" : "Doradca techniczny"}
                </div>
              </div>
              <button
                aria-label="Wyloguj"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-navy-700 text-ink-500 hover:border-gold-500 hover:text-gold-400"
                onClick={async () => {
                  await getDataSource().logout();
                  router.replace("/login");
                }}
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 pb-24 pt-6">{children}</main>
      </div>
    </UserContext.Provider>
  );
}
