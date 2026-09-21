// Model danych Voltri — wspólny dla warstwy mock i Supabase.
// Nazwy pól odwzorowują kolumny tabel (snake_case) z supabase/migrations.

export type Rola = "doradca" | "admin";

export interface Profil {
  id: string;
  imie_nazwisko: string;
  email: string;
  rola: Rola;
  telefon?: string;
}

export type StatusWywiadu =
  | "szkic"
  | "w_trakcie"
  | "zakonczony"
  | "oferta_wyslana";

export const STATUS_WYWIADU_LABEL: Record<StatusWywiadu, string> = {
  szkic: "Szkic",
  w_trakcie: "W trakcie",
  zakonczony: "Zakończony",
  oferta_wyslana: "Oferta wysłana",
};

export type TypObiektu =
  | "dom_jednorodzinny"
  | "dom_wielorodzinny"
  | "gospodarstwo"
  | "firma"
  | "inny";

export const TYP_OBIEKTU_LABEL: Record<TypObiektu, string> = {
  dom_jednorodzinny: "Dom jednorodzinny",
  dom_wielorodzinny: "Dom wielorodzinny",
  gospodarstwo: "Gospodarstwo rolne",
  firma: "Firma / obiekt komercyjny",
  inny: "Inny",
};

export interface Klient {
  id: string;
  imie_nazwisko: string;
  telefon: string;
  email: string;
  adres: string;
  typ_obiektu: TypObiektu;
  numer_vlt: string; // wewnętrzny numer klienta Voltri, np. VLT-2026-0142
}

export type StatusLeada =
  | "nowy"
  | "wywiad"
  | "oferta"
  | "negocjacje"
  | "wygrany"
  | "przegrany";

export interface Lead {
  id: string;
  klient_id: string;
  handlowiec_id: string;
  zrodlo: string;
  status: StatusLeada;
  wartosc_szacowana: number; // PLN brutto
  utworzono: string;
}

// ————————————————————————————————————————————————
// Sekcje wywiadu 0–12 (przechowywane jako jsonb `dane_sekcji`)
// ————————————————————————————————————————————————

export type CelKlienta = "oszczednosci" | "niezaleznosc" | "ekologia" | "przyszlosc";

export const CEL_LABEL: Record<CelKlienta, string> = {
  oszczednosci: "Oszczędności / szybki zwrot (ROI)",
  niezaleznosc: "Niezależność energetyczna / backup",
  ekologia: "Ekologia i czysta energia",
  przyszlosc: "Przygotowanie pod EV / pompę ciepła",
};

export interface Sekcja0Checklista {
  telefon_naladowany?: boolean;
  aplikacja_kompas?: boolean; // kompas / Sun Surveyor do kąta i zacienienia
  miarka_dalmierz?: boolean;
  latarka?: boolean;
  poproszono_o_rachunek?: boolean;
}

export interface Sekcja1Motywacja {
  co_sklonilo?: string;
  rodzaj?: "nowa" | "rozbudowa";
  rozbudowa_moc_kwp?: number;
  rozbudowa_falownik?: string;
  rozbudowa_rok?: number;
  inne_firmy_wycenialy?: boolean;
  inne_firmy_szczegoly?: string;
  cele_ranking?: CelKlienta[]; // od najważniejszego
}

export type Taryfa = "G11" | "G12" | "G12W" | "inna";

export interface Sekcja2Zuzycie {
  roczne_kwh?: number;
  sredni_rachunek_pln?: number;
  taryfa?: Taryfa;
  sprzedawca_osd?: string;
  jest_prosumentem?: boolean;
  rozklad_dobowy?: "rano_wieczor" | "caly_dzien" | "glownie_wieczor" | "weekendy";
  sezonowosc?: "lato_wiecej" | "zima_wiecej" | "rownomiernie";
  najwieksze_odbiorniki?: string[];
  plany?: ("ev" | "pompa_ciepla" | "klimatyzacja" | "rekuperacja" | "rozbudowa_domu")[];
}

export const PLAN_LABEL: Record<NonNullable<Sekcja2Zuzycie["plany"]>[number], string> = {
  ev: "Samochód elektryczny",
  pompa_ciepla: "Pompa ciepła",
  klimatyzacja: "Klimatyzacja",
  rekuperacja: "Rekuperacja",
  rozbudowa_domu: "Rozbudowa domu",
};

export interface Sekcja3Dach {
  miejsce_montazu?: "dach" | "grunt";
  typ_dachu?: "dwuspadowy" | "czterospadowy" | "plaski" | "jednospadowy" | "inny";
  pokrycie?: "blachodachowka" | "dachowka_ceramiczna" | "blacha_trapezowa" | "papa" | "gont" | "inne";
  liczba_polaci?: number;
  orientacja?: string; // np. "S", "SE/SW"
  kat_nachylenia?: number; // stopnie
  stan_dachu?: "bardzo_dobry" | "dobry" | "do_remontu";
  przeszkody?: string; // kominy, okna dachowe, anteny
  zacienienie?: "brak" | "niewielkie" | "znaczne";
  zacienienie_opis?: string;
  grunt_opis?: string;
}

export interface Sekcja4Elektryka {
  przylacze?: "1_faza" | "3_fazy";
  moc_umowna_kw?: number;
  rozdzielnica_miejsce?: string;
  rozdzielnica_zabezpieczenia?: string;
  trasa_kabli?: string;
  miejsce_falownik?: string;
  miejsce_magazyn?: string;
}

export interface Sekcja5Magazyn {
  zainteresowanie?: "tak" | "nie" | "do_rozwazenia";
  pojemnosc_kwh?: number;
  backup?: "caly_dom" | "wydzielone_obwody" | "brak";
  obwody_krytyczne?: string;
  technologia_lifepo4?: boolean;
  skalowalnosc?: boolean;
}

export interface Sekcja6Ogrzewanie {
  obecne_zrodlo?: "wegiel" | "gaz" | "olej" | "prad" | "pellet" | "pompa_ciepla" | "inne";
  zainteresowanie_pompa?: "tak" | "nie" | "do_rozwazenia";
  moc_kw?: number;
  zastapi_obecne?: boolean;
  uwagi?: string;
}

export interface Sekcja7EV {
  posiada_ev?: boolean;
  planuje_ev?: boolean;
  model_lub_plany?: string;
  ladowarka?: "ac_wallbox" | "dc" | "brak";
  lokalizacja_ladowarki?: string;
}

export interface Sekcja8PV {
  oczekiwana_moc_kwp?: number;
  preferencje_producenci?: string;
  estetyka?: "full_black" | "standard" | "bez_znaczenia";
  uwagi?: string;
}

export interface Sekcja9Dokumentacja {
  zdjecia_dach?: boolean;
  zdjecie_licznik?: boolean;
  zdjecie_rozdzielnica?: boolean;
  zdjecie_miejsce_falownik?: boolean;
  zdjecia_przeszkody?: boolean;
  rachunek_roczny?: boolean;
  mapka_dzialki?: boolean;
  wczesniejsze_oferty?: boolean;
}

export interface Sekcja10Przylacze {
  numer_ppe?: string;
  numer_licznika?: string;
  ograniczenia_mocy?: string;
}

export interface Sekcja11Budzet {
  budzet_od?: number;
  budzet_do?: number;
  finansowanie?: "gotowka" | "kredyt" | "leasing" | "mieszane";
  dotacje?: ("moj_prad" | "czyste_powietrze" | "ulga_termomodernizacyjna")[];
}

export const DOTACJA_LABEL: Record<NonNullable<Sekcja11Budzet["dotacje"]>[number], string> = {
  moj_prad: "Mój Prąd",
  czyste_powietrze: "Czyste Powietrze",
  ulga_termomodernizacyjna: "Ulga termomodernizacyjna",
};

export interface Sekcja12Podsumowanie {
  ustalenia?: string;
  termin_oferty?: string; // ISO date
  zadania_followup?: TypZadania[];
}

export interface DaneSekcji {
  s0?: Sekcja0Checklista;
  s1?: Sekcja1Motywacja;
  s2?: Sekcja2Zuzycie;
  s3?: Sekcja3Dach;
  s4?: Sekcja4Elektryka;
  s5?: Sekcja5Magazyn;
  s6?: Sekcja6Ogrzewanie;
  s7?: Sekcja7EV;
  s8?: Sekcja8PV;
  s9?: Sekcja9Dokumentacja;
  s10?: Sekcja10Przylacze;
  s11?: Sekcja11Budzet;
  s12?: Sekcja12Podsumowanie;
}

// ————————————————————————————————————————————————

export interface Wywiad {
  id: string;
  handlowiec_id: string;
  klient_id: string | null;
  lead_id: string | null;
  status: StatusWywiadu;
  data_wizyty: string; // ISO datetime
  dane_sekcji: DaneSekcji;
  nagranie_url: string | null;
  zgoda_rodo: boolean;
  transkrypt: string | null;
  podsumowanie_ai: string | null;
  utworzono: string;
  zaktualizowano: string;
}

export type TypPliku = "zdjecie" | "dokument" | "nagranie";

export interface Plik {
  id: string;
  wywiad_id: string;
  sekcja: number; // 0–12
  url: string; // object URL (mock) lub ścieżka Storage
  typ: TypPliku;
  opis: string;
  nazwa: string;
  utworzono: string;
}

export type TypZadania =
  | "oddzwonic"
  | "wizja_lokalna"
  | "przygotowac_oferte"
  | "doslac_dokument";

export const TYP_ZADANIA_LABEL: Record<TypZadania, string> = {
  oddzwonic: "Oddzwonić",
  wizja_lokalna: "Wizja lokalna",
  przygotowac_oferte: "Przygotować ofertę",
  doslac_dokument: "Dosłać dokument",
};

export type StatusZadania = "otwarte" | "zrobione";

export interface Zadanie {
  id: string;
  wywiad_id: string | null;
  handlowiec_id: string;
  typ: TypZadania;
  opis: string;
  termin: string; // ISO date
  status: StatusZadania;
}

export type KategoriaProduktu =
  | "panel"
  | "falownik"
  | "magazyn"
  | "pompa_ciepla"
  | "ladowarka"
  | "konstrukcja"
  | "usluga";

export interface Produkt {
  id: string;
  kategoria: KategoriaProduktu;
  nazwa: string;
  opis: string;
  jednostka: "szt" | "kpl" | "kWp";
  cena_netto: number; // PLN
  moc_kwp?: number; // dla paneli — moc jednego modułu w kWp
  pojemnosc_kwh?: number;
  moc_kw?: number;
}

export interface PozycjaOferty {
  produkt_id: string;
  nazwa: string;
  ilosc: number;
  cena_netto: number; // jednostkowa
  wartosc_netto: number;
  stawka_vat: 8 | 23;
  kwota_vat: number;
  wartosc_brutto: number;
}

export type StatusOferty = "robocza" | "wyslana" | "zaakceptowana" | "odrzucona";

export interface Oferta {
  id: string;
  wywiad_id: string;
  klient_id: string;
  handlowiec_id: string;
  numer: string; // np. OF/2026/07/012
  pozycje: PozycjaOferty[];
  suma_netto: number;
  suma_vat: number;
  suma_brutto: number;
  stawka_vat_domyslna: 8 | 23;
  status: StatusOferty;
  utworzono: string;
}

export interface WizytaKalendarz {
  wywiad_id: string;
  data: string;
  klient_nazwa: string;
  adres: string;
}

export type KolorNawyku = "gold" | "blue" | "green" | "purple";

export interface Nawyk {
  id: string;
  user_id: string;
  nazwa: string;
  opis: string;
  kolor: KolorNawyku;
  aktywny: boolean;
  utworzono: string;
}

export interface WpisNawyku {
  id: string;
  nawyk_id: string;
  user_id: string;
  data: string;
  wykonano: boolean;
}
