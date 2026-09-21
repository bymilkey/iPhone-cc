"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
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
import type { DataSource } from "./index";
import { dodajDoKolejki, uruchomSync, type OperacjaSync } from "../offline";

// Implementacja Supabase — te same sygnatury co MockDataSource.
// Wymaga zaaplikowania supabase/migrations/0001_init.sql (tabele + RLS + Storage).
// Izolację danych per handlowiec zapewnia RLS po stronie bazy.

const BUCKET = "wywiady";

export class SupabaseDataSource implements DataSource {
  private client: SupabaseClient;

  constructor() {
    this.client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    uruchomSync((op) => this.wykonajZalegla(op));
  }

  private async wykonajZalegla(op: OperacjaSync): Promise<void> {
    if (op.akcja === "insert") {
      const { error } = await this.client.from(op.tabela).upsert(op.payload);
      if (error) throw error;
    } else {
      const { error } = await this.client
        .from(op.tabela)
        .update(op.payload)
        .eq("id", op.rekordId);
      if (error) throw error;
    }
  }

  /** Zapis z tolerancją braku sieci: offline → kolejka sync. */
  private async zapisz(
    tabela: string,
    akcja: "insert" | "update",
    rekordId: string,
    payload: Record<string, unknown>
  ): Promise<void> {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      dodajDoKolejki({ tabela, akcja, rekordId, payload });
      return;
    }
    try {
      await this.wykonajZalegla({
        id: "",
        tabela,
        akcja,
        rekordId,
        payload,
        utworzono: "",
      });
    } catch {
      dodajDoKolejki({ tabela, akcja, rekordId, payload });
    }
  }

  async login(email: string, haslo: string): Promise<Profil | null> {
    const { data, error } = await this.client.auth.signInWithPassword({
      email,
      password: haslo,
    });
    if (error || !data.user) return null;
    return this.currentUser();
  }

  async logout(): Promise<void> {
    await this.client.auth.signOut();
    document.cookie = "voltri_session=; path=/; max-age=0";
  }

  async currentUser(): Promise<Profil | null> {
    const { data } = await this.client.auth.getUser();
    if (!data.user) return null;
    const { data: profil } = await this.client
      .from("profile")
      .select("*")
      .eq("id", data.user.id)
      .single();
    if (profil) {
      document.cookie = `voltri_session=${data.user.id}; path=/; max-age=2592000; samesite=lax`;
    }
    return (profil as Profil) ?? null;
  }

  async getWywiady(): Promise<Wywiad[]> {
    const { data, error } = await this.client
      .from("wywiady")
      .select("*")
      .order("data_wizyty", { ascending: false });
    if (error) throw error;
    return (data ?? []) as Wywiad[];
  }

  async getWywiad(id: string): Promise<Wywiad | null> {
    const { data } = await this.client.from("wywiady").select("*").eq("id", id).single();
    return (data as Wywiad) ?? null;
  }

  async createWywiad(dataWizyty?: string): Promise<Wywiad> {
    const user = await this.currentUser();
    if (!user) throw new Error("Brak sesji");
    const teraz = new Date().toISOString();
    const wywiad: Wywiad = {
      id: crypto.randomUUID(),
      handlowiec_id: user.id,
      klient_id: null,
      lead_id: null,
      status: "szkic",
      data_wizyty: dataWizyty ?? teraz,
      dane_sekcji: {},
      nagranie_url: null,
      zgoda_rodo: false,
      transkrypt: null,
      podsumowanie_ai: null,
      utworzono: teraz,
      zaktualizowano: teraz,
    };
    await this.zapisz("wywiady", "insert", wywiad.id, wywiad as unknown as Record<string, unknown>);
    return wywiad;
  }

  async updateWywiad(id: string, patch: Partial<Wywiad>): Promise<Wywiad> {
    const payload = { ...patch, zaktualizowano: new Date().toISOString() };
    await this.zapisz("wywiady", "update", id, payload as Record<string, unknown>);
    const aktualny = await this.getWywiad(id);
    return aktualny ?? ({ id, ...payload } as Wywiad);
  }

  async getKlienci(): Promise<Klient[]> {
    const { data } = await this.client.from("klienci").select("*");
    return (data ?? []) as Klient[];
  }

  async getKlient(id: string): Promise<Klient | null> {
    const { data } = await this.client.from("klienci").select("*").eq("id", id).single();
    return (data as Klient) ?? null;
  }

  async upsertKlient(klient: Partial<Klient> & { id?: string }): Promise<Klient> {
    const id = klient.id ?? crypto.randomUUID();
    const rok = new Date().getFullYear();
    const rekord: Klient = {
      id,
      imie_nazwisko: klient.imie_nazwisko ?? "",
      telefon: klient.telefon ?? "",
      email: klient.email ?? "",
      adres: klient.adres ?? "",
      typ_obiektu: klient.typ_obiektu ?? "dom_jednorodzinny",
      numer_vlt:
        klient.numer_vlt ?? `VLT-${rok}-${Math.floor(1000 + Math.random() * 9000)}`,
    };
    await this.zapisz("klienci", "insert", id, rekord as unknown as Record<string, unknown>);
    return rekord;
  }

  async getLeady(): Promise<Lead[]> {
    const { data } = await this.client.from("leady").select("*");
    return (data ?? []) as Lead[];
  }

  async upsertLead(lead: Partial<Lead> & { id?: string }): Promise<Lead> {
    const user = await this.currentUser();
    if (!user) throw new Error("Brak sesji");
    const id = lead.id ?? crypto.randomUUID();
    const rekord: Lead = {
      id,
      klient_id: lead.klient_id ?? "",
      handlowiec_id: lead.handlowiec_id ?? user.id,
      zrodlo: lead.zrodlo ?? "Wywiad terenowy",
      status: lead.status ?? "wywiad",
      wartosc_szacowana: lead.wartosc_szacowana ?? 0,
      utworzono: lead.id ? (lead.utworzono ?? new Date().toISOString()) : new Date().toISOString(),
    };
    await this.zapisz("leady", "insert", id, rekord as unknown as Record<string, unknown>);
    return rekord;
  }

  async getZadania(): Promise<Zadanie[]> {
    const { data } = await this.client.from("zadania").select("*").order("termin");
    return (data ?? []) as Zadanie[];
  }

  async createZadanie(z: Omit<Zadanie, "id">): Promise<Zadanie> {
    const zadanie: Zadanie = { ...z, id: crypto.randomUUID() };
    await this.zapisz("zadania", "insert", zadanie.id, zadanie as unknown as Record<string, unknown>);
    return zadanie;
  }

  async updateZadanie(id: string, patch: Partial<Zadanie>): Promise<Zadanie> {
    await this.zapisz("zadania", "update", id, patch as Record<string, unknown>);
    const { data } = await this.client.from("zadania").select("*").eq("id", id).single();
    return (data as Zadanie) ?? ({ id, ...patch } as Zadanie);
  }

  async getNawyki(): Promise<Nawyk[]> {
    const { data, error } = await this.client.from("nawyki").select("*").eq("aktywny", true).order("utworzono");
    if (error) throw error;
    return (data ?? []) as Nawyk[];
  }

  async createNawyk(data: Omit<Nawyk, "id" | "user_id" | "utworzono">): Promise<Nawyk> {
    const user = await this.currentUser();
    if (!user) throw new Error("Brak sesji");
    const nawyk: Nawyk = { ...data, id: crypto.randomUUID(), user_id: user.id, utworzono: new Date().toISOString() };
    await this.zapisz("nawyki", "insert", nawyk.id, nawyk as unknown as Record<string, unknown>);
    return nawyk;
  }

  async updateNawyk(id: string, patch: Partial<Nawyk>): Promise<Nawyk> {
    await this.zapisz("nawyki", "update", id, patch as Record<string, unknown>);
    const { data } = await this.client.from("nawyki").select("*").eq("id", id).single();
    return (data as Nawyk) ?? ({ id, ...patch } as Nawyk);
  }

  async deleteNawyk(id: string): Promise<void> {
    await this.updateNawyk(id, { aktywny: false });
  }

  async getWpisyNawykow(od: string, doDaty: string): Promise<WpisNawyku[]> {
    const { data, error } = await this.client.from("wpisy_nawykow").select("*").gte("data", od).lte("data", doDaty);
    if (error) throw error;
    return (data ?? []) as WpisNawyku[];
  }

  async ustawWpisNawyku(nawykId: string, data: string, wykonano: boolean): Promise<WpisNawyku> {
    const user = await this.currentUser();
    if (!user) throw new Error("Brak sesji");
    const { data: istnieje } = await this.client
      .from("wpisy_nawykow")
      .select("id")
      .eq("nawyk_id", nawykId)
      .eq("data", data)
      .maybeSingle();
    const wpis: WpisNawyku = {
      id: (istnieje?.id as string | undefined) ?? crypto.randomUUID(),
      nawyk_id: nawykId,
      user_id: user.id,
      data,
      wykonano,
    };
    await this.zapisz("wpisy_nawykow", "insert", wpis.id, wpis as unknown as Record<string, unknown>);
    return wpis;
  }

  async getOferty(): Promise<Oferta[]> {
    const { data } = await this.client.from("oferty").select("*");
    return (data ?? []) as Oferta[];
  }

  async getOferta(id: string): Promise<Oferta | null> {
    const { data } = await this.client.from("oferty").select("*").eq("id", id).single();
    return (data as Oferta) ?? null;
  }

  async createOferta(o: Omit<Oferta, "id" | "numer" | "utworzono">): Promise<Oferta> {
    const teraz = new Date();
    const oferta: Oferta = {
      ...o,
      id: crypto.randomUUID(),
      numer: `OF/${teraz.getFullYear()}/${String(teraz.getMonth() + 1).padStart(2, "0")}/${Math.floor(
        100 + Math.random() * 900
      )}`,
      utworzono: teraz.toISOString(),
    };
    await this.zapisz("oferty", "insert", oferta.id, oferta as unknown as Record<string, unknown>);
    return oferta;
  }

  async getPliki(wywiadId: string): Promise<Plik[]> {
    const { data } = await this.client.from("pliki").select("*").eq("wywiad_id", wywiadId);
    return (data ?? []) as Plik[];
  }

  async addPlik(
    wywiadId: string,
    sekcja: number,
    blob: Blob,
    typ: TypPliku,
    nazwa: string,
    opis: string
  ): Promise<Plik> {
    const id = crypto.randomUUID();
    const sciezka = `${wywiadId}/${id}-${nazwa}`;
    const { error } = await this.client.storage.from(BUCKET).upload(sciezka, blob);
    if (error) throw error;
    const plik: Plik = {
      id,
      wywiad_id: wywiadId,
      sekcja,
      url: sciezka,
      typ,
      nazwa,
      opis,
      utworzono: new Date().toISOString(),
    };
    await this.zapisz("pliki", "insert", id, plik as unknown as Record<string, unknown>);
    return plik;
  }

  async deletePlik(id: string): Promise<void> {
    const { data } = await this.client.from("pliki").select("url").eq("id", id).single();
    if (data?.url) {
      await this.client.storage.from(BUCKET).remove([data.url as string]);
    }
    await this.client.from("pliki").delete().eq("id", id);
  }

  async resolveUrl(plik: Plik): Promise<string> {
    const { data } = await this.client.storage
      .from(BUCKET)
      .createSignedUrl(plik.url, 3600);
    return data?.signedUrl ?? "";
  }
}
