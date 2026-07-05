import {
  CEL_LABEL,
  DOTACJA_LABEL,
  PLAN_LABEL,
  TYP_ZADANIA_LABEL,
  type DaneSekcji,
} from "./types";

// Zamiana danych sekcji na czytelne pary etykieta → wartość.
// Używane w szczegółach wywiadu i w widoku PDF.

export interface Wiersz {
  label: string;
  wartosc: string;
}

const MAPY: Record<string, Record<string, string>> = {
  rodzaj: { nowa: "Nowa instalacja", rozbudowa: "Rozbudowa istniejącej" },
  rozklad_dobowy: {
    rano_wieczor: "Rano i wieczorem",
    caly_dzien: "Cały dzień",
    glownie_wieczor: "Głównie wieczorem",
    weekendy: "Głównie weekendy",
  },
  sezonowosc: {
    lato_wiecej: "Latem więcej",
    zima_wiecej: "Zimą więcej",
    rownomiernie: "Równomiernie",
  },
  miejsce_montazu: { dach: "Dach", grunt: "Montaż gruntowy" },
  typ_dachu: {
    dwuspadowy: "Dwuspadowy",
    czterospadowy: "Czterospadowy",
    plaski: "Płaski",
    jednospadowy: "Jednospadowy",
    inny: "Inny",
  },
  pokrycie: {
    blachodachowka: "Blachodachówka",
    dachowka_ceramiczna: "Dachówka ceramiczna",
    blacha_trapezowa: "Blacha trapezowa",
    papa: "Papa",
    gont: "Gont",
    inne: "Inne",
  },
  stan_dachu: { bardzo_dobry: "Bardzo dobry", dobry: "Dobry", do_remontu: "Do remontu" },
  zacienienie: { brak: "Brak", niewielkie: "Niewielkie", znaczne: "Znaczne" },
  przylacze: { "1_faza": "1 faza", "3_fazy": "3 fazy" },
  zainteresowanie: { tak: "Tak", nie: "Nie", do_rozwazenia: "Do rozważenia" },
  backup: { caly_dom: "Cały dom", wydzielone_obwody: "Wydzielone obwody", brak: "Bez backupu" },
  obecne_zrodlo: {
    wegiel: "Węgiel",
    gaz: "Gaz",
    olej: "Olej",
    prad: "Prąd",
    pellet: "Pellet",
    pompa_ciepla: "Pompa ciepła",
    inne: "Inne",
  },
  zainteresowanie_pompa: { tak: "Tak", nie: "Nie", do_rozwazenia: "Do rozważenia" },
  ladowarka: { ac_wallbox: "AC wallbox", dc: "DC", brak: "Bez ładowarki" },
  estetyka: { full_black: "Full black", standard: "Standard", bez_znaczenia: "Bez znaczenia" },
  finansowanie: { gotowka: "Gotówka", kredyt: "Kredyt", leasing: "Leasing", mieszane: "Mieszane" },
};

const ETYKIETY: Record<string, string> = {
  telefon_naladowany: "Telefon naładowany",
  aplikacja_kompas: "Aplikacja kompas / Sun Surveyor",
  miarka_dalmierz: "Miarka / dalmierz",
  latarka: "Latarka",
  poproszono_o_rachunek: "Poproszono o roczny rachunek",
  co_sklonilo: "Co skłoniło teraz",
  rodzaj: "Rodzaj inwestycji",
  rozbudowa_moc_kwp: "Obecna moc PV [kWp]",
  rozbudowa_falownik: "Obecny falownik",
  rozbudowa_rok: "Rok montażu",
  inne_firmy_wycenialy: "Inne firmy wyceniały",
  inne_firmy_szczegoly: "Szczegóły ofert konkurencji",
  cele_ranking: "Cele (od najważniejszego)",
  roczne_kwh: "Roczne zużycie [kWh]",
  sredni_rachunek_pln: "Średni rachunek [zł/mies.]",
  taryfa: "Taryfa",
  sprzedawca_osd: "Sprzedawca / OSD",
  jest_prosumentem: "Jest prosumentem",
  rozklad_dobowy: "Rozkład dobowy",
  sezonowosc: "Sezonowość",
  najwieksze_odbiorniki: "Największe odbiorniki",
  plany: "Plany 2–3 lata",
  miejsce_montazu: "Miejsce montażu",
  typ_dachu: "Typ dachu",
  pokrycie: "Pokrycie",
  liczba_polaci: "Liczba połaci",
  orientacja: "Orientacja",
  kat_nachylenia: "Kąt nachylenia [°]",
  stan_dachu: "Stan dachu",
  przeszkody: "Przeszkody",
  zacienienie: "Zacienienie",
  zacienienie_opis: "Opis zacienienia",
  grunt_opis: "Miejsce montażu gruntowego",
  przylacze: "Przyłącze",
  moc_umowna_kw: "Moc umowna [kW]",
  rozdzielnica_miejsce: "Rozdzielnica — miejsce",
  rozdzielnica_zabezpieczenia: "Zabezpieczenia",
  trasa_kabli: "Trasa kabli",
  miejsce_falownik: "Miejsce na falownik",
  miejsce_magazyn: "Miejsce na magazyn",
  zainteresowanie: "Zainteresowanie",
  pojemnosc_kwh: "Pojemność [kWh]",
  backup: "Backup",
  obwody_krytyczne: "Obwody krytyczne",
  technologia_lifepo4: "Technologia LiFePO4",
  skalowalnosc: "Skalowalność",
  obecne_zrodlo: "Obecne źródło ciepła",
  zainteresowanie_pompa: "Zainteresowanie pompą",
  moc_kw: "Moc [kW]",
  zastapi_obecne: "Zastąpi obecne źródło",
  uwagi: "Uwagi",
  posiada_ev: "Posiada EV",
  planuje_ev: "Planuje EV",
  model_lub_plany: "Model / plany",
  ladowarka: "Ładowarka",
  lokalizacja_ladowarki: "Lokalizacja ładowarki",
  oczekiwana_moc_kwp: "Oczekiwana moc [kWp]",
  preferencje_producenci: "Preferencje producentów",
  estetyka: "Estetyka",
  zdjecia_dach: "Zdjęcia dachu",
  zdjecie_licznik: "Zdjęcie licznika",
  zdjecie_rozdzielnica: "Zdjęcie rozdzielnicy",
  zdjecie_miejsce_falownik: "Zdjęcie miejsca na falownik",
  zdjecia_przeszkody: "Zdjęcia przeszkód",
  rachunek_roczny: "Roczny rachunek",
  mapka_dzialki: "Mapka działki",
  wczesniejsze_oferty: "Wcześniejsze oferty",
  numer_ppe: "Numer PPE",
  numer_licznika: "Numer licznika",
  ograniczenia_mocy: "Ograniczenia mocy",
  budzet_od: "Budżet od [zł]",
  budzet_do: "Budżet do [zł]",
  finansowanie: "Finansowanie",
  dotacje: "Programy wsparcia",
  ustalenia: "Ustalenia",
  termin_oferty: "Termin oferty",
  zadania_followup: "Zadania follow-up",
};

function formatuj(klucz: string, wartosc: unknown): string {
  if (typeof wartosc === "boolean") return wartosc ? "Tak" : "Nie";
  if (Array.isArray(wartosc)) {
    if (klucz === "cele_ranking") {
      return wartosc
        .map((c, i) => `${i + 1}. ${CEL_LABEL[c as keyof typeof CEL_LABEL] ?? c}`)
        .join("; ");
    }
    if (klucz === "plany") {
      return wartosc.map((p) => PLAN_LABEL[p as keyof typeof PLAN_LABEL] ?? p).join(", ");
    }
    if (klucz === "dotacje") {
      return wartosc.map((d) => DOTACJA_LABEL[d as keyof typeof DOTACJA_LABEL] ?? d).join(", ");
    }
    if (klucz === "zadania_followup") {
      return wartosc
        .map((z) => TYP_ZADANIA_LABEL[z as keyof typeof TYP_ZADANIA_LABEL] ?? z)
        .join(", ");
    }
    return wartosc.join(", ");
  }
  const mapa = MAPY[klucz];
  if (mapa && typeof wartosc === "string" && mapa[wartosc]) return mapa[wartosc];
  return String(wartosc);
}

export function wierszeSekcji(klucz: keyof DaneSekcji, dane: DaneSekcji): Wiersz[] {
  const sekcja = dane[klucz];
  if (!sekcja) return [];
  return Object.entries(sekcja)
    .filter(([, v]) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && !v.length))
    .map(([k, v]) => ({
      label: ETYKIETY[k] ?? k,
      wartosc: formatuj(k, v),
    }));
}
