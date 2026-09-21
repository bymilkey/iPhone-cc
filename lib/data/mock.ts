"use client";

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
import {
  SEED_KLIENCI,
  SEED_LEADY,
  SEED_OFERTY,
  SEED_PROFILE,
  SEED_WYWIADY,
  SEED_ZADANIA,
} from "./seed";

// Implementacja mock: cała baza w localStorage (przeżywa reload i brak sieci),
// pliki binarne (zdjęcia, dokumenty, nagrania) w IndexedDB.

const DB_KEY = "voltri:db:v1";
const SESSION_KEY = "voltri:session";
const IDB_NAME = "voltri-pliki";
const IDB_STORE = "pliki";

interface Baza {
  wywiady: Wywiad[];
  klienci: Klient[];
  leady: Lead[];
  zadania: Zadanie[];
  oferty: Oferta[];
  pliki: Plik[];
  nawyki: Nawyk[];
  wpisy_nawykow: WpisNawyku[];
}

function nowyId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function loadBaza(): Baza {
  if (typeof window === "undefined") {
    return {
      wywiady: [],
      klienci: [],
      leady: [],
      zadania: [],
      oferty: [],
      pliki: [],
      nawyki: [],
      wpisy_nawykow: [],
    };
  }
  const raw = window.localStorage.getItem(DB_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<Baza>;
      return {
        wywiady: parsed.wywiady ?? [],
        klienci: parsed.klienci ?? [],
        leady: parsed.leady ?? [],
        zadania: parsed.zadania ?? [],
        oferty: parsed.oferty ?? [],
        pliki: parsed.pliki ?? [],
        nawyki: parsed.nawyki ?? [],
        wpisy_nawykow: parsed.wpisy_nawykow ?? [],
      };
    } catch {
      // uszkodzony zapis — odtwórz z seeda
    }
  }
  const baza: Baza = {
    wywiady: structuredClone(SEED_WYWIADY),
    klienci: structuredClone(SEED_KLIENCI),
    leady: structuredClone(SEED_LEADY),
    zadania: structuredClone(SEED_ZADANIA),
    oferty: structuredClone(SEED_OFERTY),
    pliki: [],
    nawyki: [],
    wpisy_nawykow: [],
  };
  window.localStorage.setItem(DB_KEY, JSON.stringify(baza));
  return baza;
}

function saveBaza(baza: Baza) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(DB_KEY, JSON.stringify(baza));
  }
}

// — IndexedDB dla blobów —

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(IDB_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut(id: string, blob: Blob): Promise<void> {
  const db = await openIdb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(blob, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

async function idbGet(id: string): Promise<Blob | null> {
  const db = await openIdb();
  const blob = await new Promise<Blob | null>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readonly");
    const req = tx.objectStore(IDB_STORE).get(id);
    req.onsuccess = () => resolve((req.result as Blob) ?? null);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return blob;
}

async function idbDelete(id: string): Promise<void> {
  const db = await openIdb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export class MockDataSource implements DataSource {
  private objectUrls = new Map<string, string>();

  private async user(): Promise<Profil | null> {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const profil = SEED_PROFILE.find((p) => p.id === raw);
    if (!profil) return null;
    const { haslo: _haslo, ...bezHasla } = profil;
    return bezHasla;
  }

  /** RLS: doradca widzi tylko swoje rekordy, admin wszystko. */
  private async widoczne<T extends { handlowiec_id: string }>(rows: T[]): Promise<T[]> {
    const u = await this.user();
    if (!u) return [];
    return u.rola === "admin" ? rows : rows.filter((r) => r.handlowiec_id === u.id);
  }

  async login(email: string, haslo: string): Promise<Profil | null> {
    const profil = SEED_PROFILE.find(
      (p) => p.email.toLowerCase() === email.trim().toLowerCase() && p.haslo === haslo
    );
    if (!profil) return null;
    window.localStorage.setItem(SESSION_KEY, profil.id);
    document.cookie = `voltri_session=${profil.id}; path=/; max-age=2592000; samesite=lax`;
    const { haslo: _haslo, ...bezHasla } = profil;
    return bezHasla;
  }

  async logout(): Promise<void> {
    window.localStorage.removeItem(SESSION_KEY);
    document.cookie = "voltri_session=; path=/; max-age=0";
  }

  currentUser(): Promise<Profil | null> {
    return this.user();
  }

  async getWywiady(): Promise<Wywiad[]> {
    return this.widoczne(loadBaza().wywiady);
  }

  async getWywiad(id: string): Promise<Wywiad | null> {
    const rows = await this.widoczne(loadBaza().wywiady);
    return rows.find((w) => w.id === id) ?? null;
  }

  async createWywiad(dataWizyty?: string): Promise<Wywiad> {
    const u = await this.user();
    if (!u) throw new Error("Brak sesji");
    const teraz = new Date().toISOString();
    const wywiad: Wywiad = {
      id: nowyId("w"),
      handlowiec_id: u.id,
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
    const baza = loadBaza();
    baza.wywiady.unshift(wywiad);
    saveBaza(baza);
    return wywiad;
  }

  async updateWywiad(id: string, patch: Partial<Wywiad>): Promise<Wywiad> {
    const baza = loadBaza();
    const idx = baza.wywiady.findIndex((w) => w.id === id);
    if (idx === -1) throw new Error(`Wywiad ${id} nie istnieje`);
    baza.wywiady[idx] = {
      ...baza.wywiady[idx],
      ...patch,
      zaktualizowano: new Date().toISOString(),
    };
    saveBaza(baza);
    return baza.wywiady[idx];
  }

  async getKlienci(): Promise<Klient[]> {
    return loadBaza().klienci;
  }

  async getKlient(id: string): Promise<Klient | null> {
    return loadBaza().klienci.find((k) => k.id === id) ?? null;
  }

  async upsertKlient(klient: Partial<Klient> & { id?: string }): Promise<Klient> {
    const baza = loadBaza();
    if (klient.id) {
      const idx = baza.klienci.findIndex((k) => k.id === klient.id);
      if (idx !== -1) {
        baza.klienci[idx] = { ...baza.klienci[idx], ...klient };
        saveBaza(baza);
        return baza.klienci[idx];
      }
    }
    const rok = new Date().getFullYear();
    const nr = (baza.klienci.length + 143).toString().padStart(4, "0");
    const nowy: Klient = {
      id: klient.id ?? nowyId("k"),
      imie_nazwisko: klient.imie_nazwisko ?? "",
      telefon: klient.telefon ?? "",
      email: klient.email ?? "",
      adres: klient.adres ?? "",
      typ_obiektu: klient.typ_obiektu ?? "dom_jednorodzinny",
      numer_vlt: klient.numer_vlt ?? `VLT-${rok}-${nr}`,
    };
    baza.klienci.push(nowy);
    saveBaza(baza);
    return nowy;
  }

  async getLeady(): Promise<Lead[]> {
    return this.widoczne(loadBaza().leady);
  }

  async upsertLead(lead: Partial<Lead> & { id?: string }): Promise<Lead> {
    const u = await this.user();
    if (!u) throw new Error("Brak sesji");
    const baza = loadBaza();
    if (lead.id) {
      const idx = baza.leady.findIndex((l) => l.id === lead.id);
      if (idx !== -1) {
        baza.leady[idx] = { ...baza.leady[idx], ...lead };
        saveBaza(baza);
        return baza.leady[idx];
      }
    }
    const nowy: Lead = {
      id: lead.id ?? nowyId("l"),
      klient_id: lead.klient_id ?? "",
      handlowiec_id: lead.handlowiec_id ?? u.id,
      zrodlo: lead.zrodlo ?? "Wywiad terenowy",
      status: lead.status ?? "wywiad",
      wartosc_szacowana: lead.wartosc_szacowana ?? 0,
      utworzono: new Date().toISOString(),
    };
    baza.leady.push(nowy);
    saveBaza(baza);
    return nowy;
  }

  async getZadania(): Promise<Zadanie[]> {
    return this.widoczne(loadBaza().zadania);
  }

  async createZadanie(z: Omit<Zadanie, "id">): Promise<Zadanie> {
    const baza = loadBaza();
    const nowe: Zadanie = { ...z, id: nowyId("z") };
    baza.zadania.push(nowe);
    saveBaza(baza);
    return nowe;
  }

  async updateZadanie(id: string, patch: Partial<Zadanie>): Promise<Zadanie> {
    const baza = loadBaza();
    const idx = baza.zadania.findIndex((z) => z.id === id);
    if (idx === -1) throw new Error(`Zadanie ${id} nie istnieje`);
    baza.zadania[idx] = { ...baza.zadania[idx], ...patch };
    saveBaza(baza);
    return baza.zadania[idx];
  }

  async getNawyki(): Promise<Nawyk[]> {
    const u = await this.user();
    if (!u) return [];
    return loadBaza().nawyki.filter((n) => n.user_id === u.id && n.aktywny);
  }

  async createNawyk(data: Omit<Nawyk, "id" | "user_id" | "utworzono">): Promise<Nawyk> {
    const u = await this.user();
    if (!u) throw new Error("Brak sesji");
    const nawyk: Nawyk = {
      ...data,
      id: nowyId("n"),
      user_id: u.id,
      utworzono: new Date().toISOString(),
    };
    const baza = loadBaza();
    baza.nawyki.unshift(nawyk);
    saveBaza(baza);
    return nawyk;
  }

  async updateNawyk(id: string, patch: Partial<Nawyk>): Promise<Nawyk> {
    const baza = loadBaza();
    const idx = baza.nawyki.findIndex((n) => n.id === id);
    if (idx === -1) throw new Error(`Nawyk ${id} nie istnieje`);
    baza.nawyki[idx] = { ...baza.nawyki[idx], ...patch };
    saveBaza(baza);
    return baza.nawyki[idx];
  }

  async deleteNawyk(id: string): Promise<void> {
    const baza = loadBaza();
    baza.nawyki = baza.nawyki.filter((n) => n.id !== id);
    baza.wpisy_nawykow = baza.wpisy_nawykow.filter((w) => w.nawyk_id !== id);
    saveBaza(baza);
  }

  async getWpisyNawykow(od: string, doDaty: string): Promise<WpisNawyku[]> {
    const u = await this.user();
    if (!u) return [];
    return loadBaza().wpisy_nawykow.filter(
      (w) => w.user_id === u.id && w.data >= od && w.data <= doDaty
    );
  }

  async ustawWpisNawyku(nawykId: string, data: string, wykonano: boolean): Promise<WpisNawyku> {
    const u = await this.user();
    if (!u) throw new Error("Brak sesji");
    const baza = loadBaza();
    const idx = baza.wpisy_nawykow.findIndex(
      (w) => w.nawyk_id === nawykId && w.data === data && w.user_id === u.id
    );
    const wpis: WpisNawyku = {
      id: idx === -1 ? nowyId("wn") : baza.wpisy_nawykow[idx].id,
      nawyk_id: nawykId,
      user_id: u.id,
      data,
      wykonano,
    };
    if (idx === -1) baza.wpisy_nawykow.push(wpis);
    else baza.wpisy_nawykow[idx] = wpis;
    saveBaza(baza);
    return wpis;
  }

  async getOferty(): Promise<Oferta[]> {
    return this.widoczne(loadBaza().oferty);
  }

  async getOferta(id: string): Promise<Oferta | null> {
    const rows = await this.widoczne(loadBaza().oferty);
    return rows.find((o) => o.id === id) ?? null;
  }

  async createOferta(o: Omit<Oferta, "id" | "numer" | "utworzono">): Promise<Oferta> {
    const baza = loadBaza();
    const teraz = new Date();
    const rok = teraz.getFullYear();
    const mies = String(teraz.getMonth() + 1).padStart(2, "0");
    const kolejny = baza.oferty.length + 42;
    const nowa: Oferta = {
      ...o,
      id: nowyId("o"),
      numer: `OF/${rok}/${mies}/${String(kolejny).padStart(3, "0")}`,
      utworzono: teraz.toISOString(),
    };
    baza.oferty.push(nowa);
    saveBaza(baza);
    return nowa;
  }

  async getPliki(wywiadId: string): Promise<Plik[]> {
    return loadBaza().pliki.filter((p) => p.wywiad_id === wywiadId);
  }

  async addPlik(
    wywiadId: string,
    sekcja: number,
    blob: Blob,
    typ: TypPliku,
    nazwa: string,
    opis: string
  ): Promise<Plik> {
    const id = nowyId("p");
    await idbPut(id, blob);
    const plik: Plik = {
      id,
      wywiad_id: wywiadId,
      sekcja,
      url: `idb:${id}`,
      typ,
      nazwa,
      opis,
      utworzono: new Date().toISOString(),
    };
    const baza = loadBaza();
    baza.pliki.push(plik);
    saveBaza(baza);
    return plik;
  }

  async deletePlik(id: string): Promise<void> {
    await idbDelete(id);
    const url = this.objectUrls.get(id);
    if (url) {
      URL.revokeObjectURL(url);
      this.objectUrls.delete(id);
    }
    const baza = loadBaza();
    baza.pliki = baza.pliki.filter((p) => p.id !== id);
    saveBaza(baza);
  }

  async resolveUrl(plik: Plik): Promise<string> {
    const cached = this.objectUrls.get(plik.id);
    if (cached) return cached;
    const blob = await idbGet(plik.id);
    if (!blob) return "";
    const url = URL.createObjectURL(blob);
    this.objectUrls.set(plik.id, url);
    return url;
  }
}
