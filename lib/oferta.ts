import { PRODUKTY } from "./produkty";
import type {
  DaneSekcji,
  Klient,
  PozycjaOferty,
  Produkt,
  Wywiad,
} from "./types";

// Dobór produktów i wyliczenia oferty na podstawie danych wywiadu.
// VAT 8% dla budynków mieszkalnych (jednorodzinnych/wielorodzinnych do 300 m²),
// 23% dla firm i pozostałych obiektów.

export function stawkaVatDlaObiektu(klient: Klient | null): 8 | 23 {
  if (!klient) return 8;
  return klient.typ_obiektu === "dom_jednorodzinny" ||
    klient.typ_obiektu === "dom_wielorodzinny"
    ? 8
    : 23;
}

/** Sugerowana moc PV [kWp]: pokrycie rocznego zużycia + zapas pod plany (EV, pompa). */
export function sugerowanaMocKwp(dane: DaneSekcji): number {
  const zPreferencji = dane.s8?.oczekiwana_moc_kwp;
  if (zPreferencji && zPreferencji > 0) return zPreferencji;
  const roczneKwh =
    dane.s2?.roczne_kwh ??
    (dane.s2?.sredni_rachunek_pln ? (dane.s2.sredni_rachunek_pln * 12) / 1.15 : 4000);
  let moc = roczneKwh / 1000; // ~1000 kWh/kWp rocznie w płn.-wsch. Polsce
  const plany = dane.s2?.plany ?? [];
  if (plany.includes("ev") || dane.s7?.planuje_ev || dane.s7?.posiada_ev) moc += 2;
  if (plany.includes("pompa_ciepla") || dane.s6?.zainteresowanie_pompa === "tak") moc += 3;
  return Math.round(moc * 10) / 10;
}

function pozycja(produkt: Produkt, ilosc: number, stawka: 8 | 23, nazwa?: string): PozycjaOferty {
  const wartoscNetto = Math.round(produkt.cena_netto * ilosc * 100) / 100;
  const kwotaVat = Math.round(wartoscNetto * (stawka / 100) * 100) / 100;
  return {
    produkt_id: produkt.id,
    nazwa: nazwa ?? produkt.nazwa,
    ilosc: Math.round(ilosc * 100) / 100,
    cena_netto: produkt.cena_netto,
    wartosc_netto: wartoscNetto,
    stawka_vat: stawka,
    kwota_vat: kwotaVat,
    wartosc_brutto: Math.round((wartoscNetto + kwotaVat) * 100) / 100,
  };
}

function znajdz(id: string): Produkt {
  const p = PRODUKTY.find((x) => x.id === id);
  if (!p) throw new Error(`Brak produktu ${id} w katalogu`);
  return p;
}

/** Automatyczny dobór pozycji oferty z danych wywiadu. */
export function dobierzPozycje(wywiad: Wywiad, klient: Klient | null): PozycjaOferty[] {
  const dane = wywiad.dane_sekcji;
  const stawka = stawkaVatDlaObiektu(klient);
  const pozycje: PozycjaOferty[] = [];

  // Panele: full black → JA Solar 450, inaczej LONGi 430
  const fullBlack = dane.s8?.estetyka === "full_black";
  const panel = znajdz(fullBlack ? "pv-ja-450" : "pv-longi-430");
  const mocDocelowa = sugerowanaMocKwp(dane);
  const liczbaPaneli = Math.max(6, Math.ceil(mocDocelowa / (panel.moc_kwp ?? 0.43)));
  const mocRzeczywista = Math.round(liczbaPaneli * (panel.moc_kwp ?? 0.43) * 100) / 100;
  pozycje.push(pozycja(panel, liczbaPaneli, stawka));

  // Falownik: magazyn → hybrydowy (6 lub 10 kW), bez magazynu → sieciowy
  const zMagazynem = dane.s5?.zainteresowanie === "tak";
  if (zMagazynem) {
    pozycje.push(pozycja(znajdz(mocRzeczywista > 7 ? "inv-fox-h3-10" : "inv-fox-h3-6"), 1, stawka));
    const pojemnosc = dane.s5?.pojemnosc_kwh ?? 5.8;
    pozycje.push(pozycja(znajdz(pojemnosc > 6 ? "bat-fox-ecs-11.6" : "bat-fox-ecs-5.8"), 1, stawka));
    if (dane.s5?.backup && dane.s5.backup !== "brak") {
      pozycje.push(pozycja(znajdz("backup-box"), 1, stawka));
    }
    pozycje.push(pozycja(znajdz("usluga-magazyn"), 1, stawka));
  } else {
    pozycje.push(pozycja(znajdz("inv-sofar-5"), 1, stawka));
  }

  // Konstrukcja: dach lub grunt
  const naGruncie = dane.s3?.miejsce_montazu === "grunt";
  pozycje.push(pozycja(znajdz(naGruncie ? "konstr-grunt" : "konstr-dach"), mocRzeczywista, stawka));

  // Montaż
  pozycje.push(pozycja(znajdz("usluga-montaz"), mocRzeczywista, stawka));

  // Pompa ciepła
  if (dane.s6?.zainteresowanie_pompa === "tak") {
    pozycje.push(pozycja(znajdz("hp-panasonic-9"), 1, stawka));
  }

  // Ładowarka EV
  if (dane.s7?.ladowarka === "ac_wallbox") {
    pozycje.push(pozycja(znajdz("ev-wallbox-11"), 1, stawka));
  }

  return pozycje;
}

export function sumyOferty(pozycje: PozycjaOferty[]) {
  const suma_netto = Math.round(pozycje.reduce((s, p) => s + p.wartosc_netto, 0) * 100) / 100;
  const suma_vat = Math.round(pozycje.reduce((s, p) => s + p.kwota_vat, 0) * 100) / 100;
  const suma_brutto = Math.round((suma_netto + suma_vat) * 100) / 100;
  return { suma_netto, suma_vat, suma_brutto };
}

/** Przelicza pozycję po ręcznej zmianie ilości lub stawki. */
export function przeliczPozycje(p: PozycjaOferty): PozycjaOferty {
  const wartosc_netto = Math.round(p.cena_netto * p.ilosc * 100) / 100;
  const kwota_vat = Math.round(wartosc_netto * (p.stawka_vat / 100) * 100) / 100;
  return {
    ...p,
    wartosc_netto,
    kwota_vat,
    wartosc_brutto: Math.round((wartosc_netto + kwota_vat) * 100) / 100,
  };
}
