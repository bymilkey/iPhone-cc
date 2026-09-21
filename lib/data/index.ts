import type {
  Klient,
  Lead,
  Oferta,
  Plik,
  Profil,
  TypPliku,
  Wywiad,
  Zadanie,
  Nawyk,
  WpisNawyku,
} from "../types";

// Wspólny interfejs warstwy danych. UI korzysta wyłącznie z niego —
// przełączenie mock → Supabase to zmiana NEXT_PUBLIC_DATA_SOURCE.
export interface DataSource {
  // Auth
  login(email: string, haslo: string): Promise<Profil | null>;
  logout(): Promise<void>;
  currentUser(): Promise<Profil | null>;

  // Wywiady
  getWywiady(): Promise<Wywiad[]>;
  getWywiad(id: string): Promise<Wywiad | null>;
  createWywiad(dataWizyty?: string): Promise<Wywiad>;
  updateWywiad(id: string, patch: Partial<Wywiad>): Promise<Wywiad>;

  // Klienci / leady
  getKlienci(): Promise<Klient[]>;
  getKlient(id: string): Promise<Klient | null>;
  upsertKlient(klient: Partial<Klient> & { id?: string }): Promise<Klient>;
  getLeady(): Promise<Lead[]>;
  upsertLead(lead: Partial<Lead> & { id?: string }): Promise<Lead>;

  // Zadania
  getZadania(): Promise<Zadanie[]>;
  createZadanie(z: Omit<Zadanie, "id">): Promise<Zadanie>;
  updateZadanie(id: string, patch: Partial<Zadanie>): Promise<Zadanie>;

  // Nawyki
  getNawyki(): Promise<Nawyk[]>;
  createNawyk(data: Omit<Nawyk, "id" | "user_id" | "utworzono">): Promise<Nawyk>;
  updateNawyk(id: string, patch: Partial<Nawyk>): Promise<Nawyk>;
  deleteNawyk(id: string): Promise<void>;
  getWpisyNawykow(od: string, doDaty: string): Promise<WpisNawyku[]>;
  ustawWpisNawyku(nawykId: string, data: string, wykonano: boolean): Promise<WpisNawyku>;

  // Oferty
  getOferty(): Promise<Oferta[]>;
  getOferta(id: string): Promise<Oferta | null>;
  createOferta(o: Omit<Oferta, "id" | "numer" | "utworzono">): Promise<Oferta>;

  // Pliki (zdjęcia / dokumenty / nagrania)
  getPliki(wywiadId: string): Promise<Plik[]>;
  addPlik(
    wywiadId: string,
    sekcja: number,
    blob: Blob,
    typ: TypPliku,
    nazwa: string,
    opis: string
  ): Promise<Plik>;
  deletePlik(id: string): Promise<void>;
  /** Zwraca URL możliwy do wyświetlenia (object URL w mock, signed URL w Supabase). */
  resolveUrl(plik: Plik): Promise<string>;
}

import { MockDataSource } from "./mock";
import { SupabaseDataSource } from "./supabase";

let instance: DataSource | null = null;

export function getDataSource(): DataSource {
  if (!instance) {
    instance =
      process.env.NEXT_PUBLIC_DATA_SOURCE === "supabase"
        ? new SupabaseDataSource()
        : new MockDataSource();
  }
  return instance;
}
