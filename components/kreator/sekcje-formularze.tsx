"use client";

import {
  Input,
  Kafel,
  KafleMulti,
  KafleRadio,
  Pole,
  TakNie,
  TextArea,
} from "@/components/ui/Podstawowe";
import { SEKCJE } from "@/lib/sekcje";
import {
  DOTACJA_LABEL,
  PLAN_LABEL,
  TYP_OBIEKTU_LABEL,
  TYP_ZADANIA_LABEL,
  type DaneSekcji,
  type Klient,
  type Plik,
  type Sekcja9Dokumentacja,
  type TypObiektu,
  type TypZadania,
} from "@/lib/types";
import { DocUpload, FotoCapture } from "./FotoCapture";
import { RankingCelow } from "./RankingCelow";

// Formularze sekcji 0–12 kreatora wywiadu. Wspólny kontrakt: dane + ustaw(patch).

export interface SekcjaProps {
  dane: DaneSekcji;
  ustaw: <K extends keyof DaneSekcji>(
    klucz: K,
    patch: Partial<NonNullable<DaneSekcji[K]>>
  ) => void;
  wywiadId: string;
  dataWizyty: string;
  ustawDateWizyty: (iso: string) => void;
  pliki: Plik[];
  odswiezPliki: () => void;
  klient: Partial<Klient>;
  ustawKlienta: (patch: Partial<Klient>) => void;
}

function num(v: string): number | undefined {
  const n = parseFloat(v.replace(",", "."));
  return Number.isFinite(n) ? n : undefined;
}

// — Sekcja 0: checklista przed wizytą + dane klienta —

const CHECKLISTA_0: { klucz: keyof NonNullable<DaneSekcji["s0"]>; label: string }[] = [
  { klucz: "telefon_naladowany", label: "Telefon naładowany (zdjęcia, kompas / Sun Surveyor)" },
  { klucz: "miarka_dalmierz", label: "Miarka / dalmierz" },
  { klucz: "latarka", label: "Latarka" },
  { klucz: "aplikacja_kompas", label: "Aplikacja do kąta i zacienienia gotowa" },
  { klucz: "poproszono_o_rachunek", label: "Poproszono klienta o roczny rachunek" },
];

export function Sekcja0({ dane, ustaw, klient, ustawKlienta, dataWizyty, ustawDateWizyty }: SekcjaProps) {
  const s0 = dane.s0 ?? {};
  return (
    <div className="space-y-6">
      <div className="space-y-2.5">
        {CHECKLISTA_0.map((c) => (
          <Kafel
            key={c.klucz}
            aktywny={!!s0[c.klucz]}
            onClick={() =>
              ustaw("s0", { [c.klucz]: !s0[c.klucz] } as Partial<
                NonNullable<DaneSekcji["s0"]>
              >)
            }
            className="w-full"
          >
            <span className="flex items-center gap-3">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 text-sm ${
                  s0[c.klucz] ? "border-gold-500 bg-gold-500 text-navy-950" : "border-navy-500"
                }`}
              >
                {s0[c.klucz] ? "✓" : ""}
              </span>
              {c.label}
            </span>
          </Kafel>
        ))}
      </div>

      <div className="space-y-4 rounded-2xl border border-navy-700 bg-navy-900/60 p-4">
        <h3 className="font-medium text-gold-400">Klient i wizyta</h3>
        <Pole label="Imię i nazwisko / nazwa" brak={!klient.imie_nazwisko}>
          <Input
            value={klient.imie_nazwisko ?? ""}
            onChange={(e) => ustawKlienta({ imie_nazwisko: e.target.value })}
            placeholder="np. Jan Kowalski"
          />
        </Pole>
        <div className="grid gap-4 sm:grid-cols-2">
          <Pole label="Telefon">
            <Input
              type="tel"
              value={klient.telefon ?? ""}
              onChange={(e) => ustawKlienta({ telefon: e.target.value })}
              placeholder="+48 …"
            />
          </Pole>
          <Pole label="E-mail">
            <Input
              type="email"
              value={klient.email ?? ""}
              onChange={(e) => ustawKlienta({ email: e.target.value })}
              placeholder="klient@…"
            />
          </Pole>
        </div>
        <Pole label="Adres inwestycji" brak={!klient.adres}>
          <Input
            value={klient.adres ?? ""}
            onChange={(e) => ustawKlienta({ adres: e.target.value })}
            placeholder="ulica, kod, miejscowość"
          />
        </Pole>
        <Pole label="Typ obiektu (decyduje o stawce VAT 8% / 23%)">
          <KafleRadio<TypObiektu>
            opcje={(Object.keys(TYP_OBIEKTU_LABEL) as TypObiektu[]).map((t) => ({
              wartosc: t,
              label: TYP_OBIEKTU_LABEL[t],
            }))}
            wartosc={klient.typ_obiektu}
            onChange={(t) => ustawKlienta({ typ_obiektu: t })}
          />
        </Pole>
        <Pole label="Data i godzina wizyty">
          <Input
            type="datetime-local"
            value={dataWizyty.slice(0, 16)}
            onChange={(e) => {
              if (e.target.value) ustawDateWizyty(new Date(e.target.value).toISOString());
            }}
          />
        </Pole>
      </div>
    </div>
  );
}

// — Sekcja 1: motywacja —

export function Sekcja1({ dane, ustaw }: SekcjaProps) {
  const s1 = dane.s1 ?? {};
  return (
    <div className="space-y-6">
      <Pole label="Co skłoniło klienta, żeby zająć się tym teraz?" brak={!s1.co_sklonilo}>
        <TextArea
          value={s1.co_sklonilo ?? ""}
          onChange={(e) => ustaw("s1", { co_sklonilo: e.target.value })}
          placeholder="np. podwyżki cen prądu, polecenie sąsiada, budowa domu…"
        />
      </Pole>
      <Pole label="Nowa instalacja czy rozbudowa istniejącej?">
        <KafleRadio
          opcje={[
            { wartosc: "nowa", label: "Nowa instalacja" },
            { wartosc: "rozbudowa", label: "Rozbudowa istniejącej" },
          ]}
          wartosc={s1.rodzaj}
          onChange={(w) => ustaw("s1", { rodzaj: w })}
        />
      </Pole>
      {s1.rodzaj === "rozbudowa" && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Pole label="Obecna moc PV [kWp]">
            <Input
              type="number"
              inputMode="decimal"
              value={s1.rozbudowa_moc_kwp ?? ""}
              onChange={(e) => ustaw("s1", { rozbudowa_moc_kwp: num(e.target.value) })}
            />
          </Pole>
          <Pole label="Model falownika">
            <Input
              value={s1.rozbudowa_falownik ?? ""}
              onChange={(e) => ustaw("s1", { rozbudowa_falownik: e.target.value })}
            />
          </Pole>
          <Pole label="Rok montażu">
            <Input
              type="number"
              inputMode="numeric"
              value={s1.rozbudowa_rok ?? ""}
              onChange={(e) => ustaw("s1", { rozbudowa_rok: num(e.target.value) })}
            />
          </Pole>
        </div>
      )}
      <Pole label="Czy inne firmy już wyceniały?">
        <TakNie
          wartosc={s1.inne_firmy_wycenialy}
          onChange={(w) => ustaw("s1", { inne_firmy_wycenialy: w })}
        />
      </Pole>
      {s1.inne_firmy_wycenialy && (
        <Pole label="Co zaproponowała konkurencja?">
          <TextArea
            value={s1.inne_firmy_szczegoly ?? ""}
            onChange={(e) => ustaw("s1", { inne_firmy_szczegoly: e.target.value })}
            placeholder="moc, magazyn, cena, terminy…"
          />
        </Pole>
      )}
      <Pole label="Cele klienta — uszereguj razem z klientem" brak={!s1.cele_ranking?.length}>
        <RankingCelow
          ranking={s1.cele_ranking ?? []}
          onChange={(r) => ustaw("s1", { cele_ranking: r })}
        />
      </Pole>
    </div>
  );
}

// — Sekcja 2: profil zużycia —

export function Sekcja2(props: SekcjaProps) {
  const { dane, ustaw, wywiadId, pliki, odswiezPliki } = props;
  const s2 = dane.s2 ?? {};
  const def = SEKCJE[2];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Pole label="Roczne zużycie [kWh] (z rachunku)" brak={!s2.roczne_kwh && !s2.sredni_rachunek_pln}>
          <Input
            type="number"
            inputMode="numeric"
            value={s2.roczne_kwh ?? ""}
            onChange={(e) => ustaw("s2", { roczne_kwh: num(e.target.value) })}
            placeholder="np. 4500"
          />
        </Pole>
        <Pole label="…lub średni miesięczny rachunek [zł]">
          <Input
            type="number"
            inputMode="numeric"
            value={s2.sredni_rachunek_pln ?? ""}
            onChange={(e) => ustaw("s2", { sredni_rachunek_pln: num(e.target.value) })}
            placeholder="np. 450"
          />
        </Pole>
      </div>
      <Pole label="Taryfa">
        <KafleRadio
          kolumny={3}
          opcje={[
            { wartosc: "G11", label: "G11", opis: "jednostrefowa" },
            { wartosc: "G12", label: "G12", opis: "dzień / noc" },
            { wartosc: "G12W", label: "G12W", opis: "+ weekendy" },
            { wartosc: "inna", label: "Inna", opis: "np. C11 (firma)" },
          ]}
          wartosc={s2.taryfa}
          onChange={(w) => ustaw("s2", { taryfa: w })}
        />
      </Pole>
      <Pole label="Sprzedawca / OSD">
        <Input
          value={s2.sprzedawca_osd ?? ""}
          onChange={(e) => ustaw("s2", { sprzedawca_osd: e.target.value })}
          placeholder="np. PGE Dystrybucja"
        />
      </Pole>
      <Pole label="Czy klient jest już prosumentem (licznik dwukierunkowy)?">
        <TakNie
          wartosc={s2.jest_prosumentem}
          onChange={(w) => ustaw("s2", { jest_prosumentem: w })}
        />
      </Pole>
      <Pole label="Rozkład dobowy zużycia">
        <KafleRadio
          opcje={[
            { wartosc: "rano_wieczor", label: "Rano i wieczorem", opis: "praca poza domem" },
            { wartosc: "caly_dzien", label: "Cały dzień", opis: "ktoś stale w domu" },
            { wartosc: "glownie_wieczor", label: "Głównie wieczorem" },
            { wartosc: "weekendy", label: "Głównie weekendy", opis: "np. dom letniskowy" },
          ]}
          wartosc={s2.rozklad_dobowy}
          onChange={(w) => ustaw("s2", { rozklad_dobowy: w })}
        />
      </Pole>
      <Pole label="Sezonowość">
        <KafleRadio
          kolumny={3}
          opcje={[
            { wartosc: "lato_wiecej", label: "Latem więcej", opis: "klima, basen" },
            { wartosc: "zima_wiecej", label: "Zimą więcej", opis: "ogrzewanie" },
            { wartosc: "rownomiernie", label: "Równomiernie" },
          ]}
          wartosc={s2.sezonowosc}
          onChange={(w) => ustaw("s2", { sezonowosc: w })}
        />
      </Pole>
      <Pole label="Największe odbiorniki (wypisz)">
        <TextArea
          value={(s2.najwieksze_odbiorniki ?? []).join(", ")}
          onChange={(e) =>
            ustaw("s2", {
              najwieksze_odbiorniki: e.target.value
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            })
          }
          placeholder="np. płyta indukcyjna, bojler, klimatyzator"
        />
      </Pole>
      <Pole label="Plany na 2–3 lata (zaznacz wszystkie)">
        <KafleMulti
          opcje={(Object.keys(PLAN_LABEL) as (keyof typeof PLAN_LABEL)[]).map((p) => ({
            wartosc: p,
            label: PLAN_LABEL[p],
          }))}
          wartosci={s2.plany ?? []}
          onChange={(w) => ustaw("s2", { plany: w })}
        />
      </Pole>
      <DocUpload
        wywiadId={wywiadId}
        sekcja={2}
        podpowiedzi={def.dokumenty ?? []}
        pliki={pliki}
        onChange={odswiezPliki}
      />
    </div>
  );
}

// — Sekcja 3: dach / miejsce montażu —

export function Sekcja3(props: SekcjaProps) {
  const { dane, ustaw, wywiadId, pliki, odswiezPliki } = props;
  const s3 = dane.s3 ?? {};
  const def = SEKCJE[3];
  return (
    <div className="space-y-6">
      <Pole label="Miejsce montażu" brak={!s3.miejsce_montazu}>
        <KafleRadio
          opcje={[
            { wartosc: "dach", label: "Dach" },
            { wartosc: "grunt", label: "Montaż gruntowy" },
          ]}
          wartosc={s3.miejsce_montazu}
          onChange={(w) => ustaw("s3", { miejsce_montazu: w })}
        />
      </Pole>
      {s3.miejsce_montazu !== "grunt" ? (
        <>
          <Pole label="Typ dachu">
            <KafleRadio
              kolumny={3}
              opcje={[
                { wartosc: "dwuspadowy", label: "Dwuspadowy" },
                { wartosc: "czterospadowy", label: "Czterospadowy" },
                { wartosc: "jednospadowy", label: "Jednospadowy" },
                { wartosc: "plaski", label: "Płaski" },
                { wartosc: "inny", label: "Inny" },
              ]}
              wartosc={s3.typ_dachu}
              onChange={(w) => ustaw("s3", { typ_dachu: w })}
            />
          </Pole>
          <Pole label="Pokrycie">
            <KafleRadio
              kolumny={3}
              opcje={[
                { wartosc: "blachodachowka", label: "Blachodachówka" },
                { wartosc: "dachowka_ceramiczna", label: "Dachówka ceramiczna" },
                { wartosc: "blacha_trapezowa", label: "Blacha trapezowa" },
                { wartosc: "papa", label: "Papa" },
                { wartosc: "gont", label: "Gont" },
                { wartosc: "inne", label: "Inne" },
              ]}
              wartosc={s3.pokrycie}
              onChange={(w) => ustaw("s3", { pokrycie: w })}
            />
          </Pole>
          <div className="grid gap-4 sm:grid-cols-3">
            <Pole label="Liczba połaci pod PV">
              <Input
                type="number"
                inputMode="numeric"
                value={s3.liczba_polaci ?? ""}
                onChange={(e) => ustaw("s3", { liczba_polaci: num(e.target.value) })}
              />
            </Pole>
            <Pole label="Orientacja (kierunek)">
              <Input
                value={s3.orientacja ?? ""}
                onChange={(e) => ustaw("s3", { orientacja: e.target.value })}
                placeholder="np. S lub E/W"
              />
            </Pole>
            <Pole label="Kąt nachylenia [°]">
              <Input
                type="number"
                inputMode="numeric"
                value={s3.kat_nachylenia ?? ""}
                onChange={(e) => ustaw("s3", { kat_nachylenia: num(e.target.value) })}
                placeholder="np. 35"
              />
            </Pole>
          </div>
          <Pole label="Stan dachu">
            <KafleRadio
              kolumny={3}
              opcje={[
                { wartosc: "bardzo_dobry", label: "Bardzo dobry" },
                { wartosc: "dobry", label: "Dobry" },
                { wartosc: "do_remontu", label: "Do remontu", opis: "PV dopiero po remoncie" },
              ]}
              wartosc={s3.stan_dachu}
              onChange={(w) => ustaw("s3", { stan_dachu: w })}
            />
          </Pole>
          <Pole label="Przeszkody na dachu">
            <Input
              value={s3.przeszkody ?? ""}
              onChange={(e) => ustaw("s3", { przeszkody: e.target.value })}
              placeholder="kominy, okna dachowe, anteny…"
            />
          </Pole>
        </>
      ) : (
        <Pole label="Opis miejsca montażu gruntowego">
          <TextArea
            value={s3.grunt_opis ?? ""}
            onChange={(e) => ustaw("s3", { grunt_opis: e.target.value })}
            placeholder="wymiary działki, odległość od budynku, rodzaj gruntu…"
          />
        </Pole>
      )}
      <Pole label="Zacienienie">
        <KafleRadio
          kolumny={3}
          opcje={[
            { wartosc: "brak", label: "Brak" },
            { wartosc: "niewielkie", label: "Niewielkie" },
            { wartosc: "znaczne", label: "Znaczne", opis: "rozważ optymalizatory" },
          ]}
          wartosc={s3.zacienienie}
          onChange={(w) => ustaw("s3", { zacienienie: w })}
        />
      </Pole>
      {s3.zacienienie && s3.zacienienie !== "brak" && (
        <Pole label="Opis zacienienia">
          <TextArea
            value={s3.zacienienie_opis ?? ""}
            onChange={(e) => ustaw("s3", { zacienienie_opis: e.target.value })}
            placeholder="co cieniuje, o jakiej porze dnia…"
          />
        </Pole>
      )}
      <FotoCapture
        wywiadId={wywiadId}
        sekcja={3}
        podpowiedzi={def.zdjecia ?? []}
        pliki={pliki}
        onChange={odswiezPliki}
      />
    </div>
  );
}

// — Sekcja 4: instalacja elektryczna —

export function Sekcja4(props: SekcjaProps) {
  const { dane, ustaw, wywiadId, pliki, odswiezPliki } = props;
  const s4 = dane.s4 ?? {};
  const def = SEKCJE[4];
  return (
    <div className="space-y-6">
      <Pole label="Rodzaj przyłącza" brak={!s4.przylacze}>
        <KafleRadio
          opcje={[
            { wartosc: "1_faza", label: "1 faza", opis: "falownik 1-fazowy do ~3,68 kW" },
            { wartosc: "3_fazy", label: "3 fazy" },
          ]}
          wartosc={s4.przylacze}
          onChange={(w) => ustaw("s4", { przylacze: w })}
        />
      </Pole>
      <Pole label="Moc umowna [kW]">
        <Input
          type="number"
          inputMode="decimal"
          value={s4.moc_umowna_kw ?? ""}
          onChange={(e) => ustaw("s4", { moc_umowna_kw: num(e.target.value) })}
          placeholder="np. 14"
        />
      </Pole>
      <div className="grid gap-4 sm:grid-cols-2">
        <Pole label="Rozdzielnica — gdzie jest?">
          <Input
            value={s4.rozdzielnica_miejsce ?? ""}
            onChange={(e) => ustaw("s4", { rozdzielnica_miejsce: e.target.value })}
            placeholder="np. garaż, kotłownia"
          />
        </Pole>
        <Pole label="Zabezpieczenia / stan">
          <Input
            value={s4.rozdzielnica_zabezpieczenia ?? ""}
            onChange={(e) => ustaw("s4", { rozdzielnica_zabezpieczenia: e.target.value })}
            placeholder="np. B25, RCD, miejsce na rozbudowę"
          />
        </Pole>
      </div>
      <Pole label="Trasa kabli (dach → falownik → rozdzielnica)">
        <TextArea
          value={s4.trasa_kabli ?? ""}
          onChange={(e) => ustaw("s4", { trasa_kabli: e.target.value })}
          placeholder="przebieg, długość, przejścia przez ściany/stropy…"
        />
      </Pole>
      <div className="grid gap-4 sm:grid-cols-2">
        <Pole label="Miejsce na falownik">
          <Input
            value={s4.miejsce_falownik ?? ""}
            onChange={(e) => ustaw("s4", { miejsce_falownik: e.target.value })}
            placeholder="np. garaż, ściana północna"
          />
        </Pole>
        <Pole label="Miejsce na magazyn">
          <Input
            value={s4.miejsce_magazyn ?? ""}
            onChange={(e) => ustaw("s4", { miejsce_magazyn: e.target.value })}
            placeholder="pomieszczenie, temperatura, wentylacja"
          />
        </Pole>
      </div>
      <FotoCapture
        wywiadId={wywiadId}
        sekcja={4}
        podpowiedzi={def.zdjecia ?? []}
        pliki={pliki}
        onChange={odswiezPliki}
      />
    </div>
  );
}

// — Sekcja 5: magazyn i backup —

export function Sekcja5({ dane, ustaw }: SekcjaProps) {
  const s5 = dane.s5 ?? {};
  return (
    <div className="space-y-6">
      <Pole label="Zainteresowanie magazynem energii" brak={!s5.zainteresowanie}>
        <KafleRadio
          kolumny={3}
          opcje={[
            { wartosc: "tak", label: "Tak" },
            { wartosc: "do_rozwazenia", label: "Do rozważenia" },
            { wartosc: "nie", label: "Nie" },
          ]}
          wartosc={s5.zainteresowanie}
          onChange={(w) => ustaw("s5", { zainteresowanie: w })}
        />
      </Pole>
      {s5.zainteresowanie !== "nie" && (
        <>
          <Pole label="Oczekiwana pojemność [kWh]">
            <KafleRadio
              kolumny={3}
              opcje={[
                { wartosc: "5.8", label: "≈ 5,8 kWh", opis: "podstawowy" },
                { wartosc: "11.6", label: "≈ 11,6 kWh", opis: "najczęstszy wybór" },
                { wartosc: "23.2", label: "≈ 23,2 kWh", opis: "duży dom / firma" },
              ]}
              wartosc={
                s5.pojemnosc_kwh !== undefined
                  ? (String(s5.pojemnosc_kwh) as "5.8" | "11.6" | "23.2")
                  : undefined
              }
              onChange={(w) => ustaw("s5", { pojemnosc_kwh: parseFloat(w) })}
            />
          </Pole>
          <Pole label="Zakres backupu przy zaniku sieci">
            <KafleRadio
              kolumny={3}
              opcje={[
                { wartosc: "caly_dom", label: "Cały dom" },
                { wartosc: "wydzielone_obwody", label: "Wydzielone obwody", opis: "tańsze, typowe" },
                { wartosc: "brak", label: "Bez backupu" },
              ]}
              wartosc={s5.backup}
              onChange={(w) => ustaw("s5", { backup: w })}
            />
          </Pole>
          {s5.backup === "wydzielone_obwody" && (
            <Pole label="Obwody krytyczne">
              <TextArea
                value={s5.obwody_krytyczne ?? ""}
                onChange={(e) => ustaw("s5", { obwody_krytyczne: e.target.value })}
                placeholder="np. piec, lodówka, oświetlenie, router"
              />
            </Pole>
          )}
          <Pole label="Technologia LiFePO4 (standard Voltri)">
            <TakNie
              wartosc={s5.technologia_lifepo4}
              onChange={(w) => ustaw("s5", { technologia_lifepo4: w })}
            />
          </Pole>
          <Pole label="Skalowalność na przyszłość (dołożenie modułów)">
            <TakNie wartosc={s5.skalowalnosc} onChange={(w) => ustaw("s5", { skalowalnosc: w })} />
          </Pole>
        </>
      )}
    </div>
  );
}

// — Sekcja 6: ogrzewanie —

export function Sekcja6({ dane, ustaw }: SekcjaProps) {
  const s6 = dane.s6 ?? {};
  return (
    <div className="space-y-6">
      <Pole label="Obecne źródło ciepła">
        <KafleRadio
          kolumny={3}
          opcje={[
            { wartosc: "wegiel", label: "Węgiel" },
            { wartosc: "gaz", label: "Gaz" },
            { wartosc: "olej", label: "Olej" },
            { wartosc: "pellet", label: "Pellet" },
            { wartosc: "prad", label: "Prąd" },
            { wartosc: "pompa_ciepla", label: "Pompa ciepła" },
            { wartosc: "inne", label: "Inne" },
          ]}
          wartosc={s6.obecne_zrodlo}
          onChange={(w) => ustaw("s6", { obecne_zrodlo: w })}
        />
      </Pole>
      <Pole label="Zainteresowanie pompą ciepła">
        <KafleRadio
          kolumny={3}
          opcje={[
            { wartosc: "tak", label: "Tak" },
            { wartosc: "do_rozwazenia", label: "Do rozważenia" },
            { wartosc: "nie", label: "Nie" },
          ]}
          wartosc={s6.zainteresowanie_pompa}
          onChange={(w) => ustaw("s6", { zainteresowanie_pompa: w })}
        />
      </Pole>
      {s6.zainteresowanie_pompa === "tak" && (
        <>
          <Pole label="Szacowana moc pompy [kW]">
            <Input
              type="number"
              inputMode="decimal"
              value={s6.moc_kw ?? ""}
              onChange={(e) => ustaw("s6", { moc_kw: num(e.target.value) })}
              placeholder="np. 9"
            />
          </Pole>
          <Pole label="Czy pompa zastąpi obecne źródło?">
            <TakNie
              wartosc={s6.zastapi_obecne}
              onChange={(w) => ustaw("s6", { zastapi_obecne: w })}
            />
          </Pole>
        </>
      )}
      <Pole label="Uwagi">
        <TextArea
          value={s6.uwagi ?? ""}
          onChange={(e) => ustaw("s6", { uwagi: e.target.value })}
          placeholder="wiek kotła, instalacja CO, ocieplenie budynku…"
        />
      </Pole>
    </div>
  );
}

// — Sekcja 7: EV —

export function Sekcja7({ dane, ustaw }: SekcjaProps) {
  const s7 = dane.s7 ?? {};
  return (
    <div className="space-y-6">
      <Pole label="Czy klient ma samochód elektryczny / hybrydę plug-in?">
        <TakNie wartosc={s7.posiada_ev} onChange={(w) => ustaw("s7", { posiada_ev: w })} />
      </Pole>
      <Pole label="Czy planuje zakup EV?">
        <TakNie wartosc={s7.planuje_ev} onChange={(w) => ustaw("s7", { planuje_ev: w })} />
      </Pole>
      {(s7.posiada_ev || s7.planuje_ev) && (
        <>
          <Pole label="Model / plany">
            <Input
              value={s7.model_lub_plany ?? ""}
              onChange={(e) => ustaw("s7", { model_lub_plany: e.target.value })}
              placeholder="np. Tesla Model 3, zakup w 2027"
            />
          </Pole>
          <Pole label="Ładowarka">
            <KafleRadio
              kolumny={3}
              opcje={[
                { wartosc: "ac_wallbox", label: "AC wallbox", opis: "11/22 kW — typowa" },
                { wartosc: "dc", label: "DC", opis: "szybka, obiekty firmowe" },
                { wartosc: "brak", label: "Bez ładowarki" },
              ]}
              wartosc={s7.ladowarka}
              onChange={(w) => ustaw("s7", { ladowarka: w })}
            />
          </Pole>
          <Pole label="Lokalizacja ładowarki">
            <Input
              value={s7.lokalizacja_ladowarki ?? ""}
              onChange={(e) => ustaw("s7", { lokalizacja_ladowarki: e.target.value })}
              placeholder="np. garaż, wiata, parking"
            />
          </Pole>
        </>
      )}
    </div>
  );
}

// — Sekcja 8: PV parametry —

export function Sekcja8({ dane, ustaw }: SekcjaProps) {
  const s8 = dane.s8 ?? {};
  return (
    <div className="space-y-6">
      <Pole label="Oczekiwana moc instalacji [kWp]" brak={!s8.oczekiwana_moc_kwp}>
        <Input
          type="number"
          inputMode="decimal"
          value={s8.oczekiwana_moc_kwp ?? ""}
          onChange={(e) => ustaw("s8", { oczekiwana_moc_kwp: num(e.target.value) })}
          placeholder="np. 6,5 — zostaw puste, dobierzemy z zużycia"
        />
      </Pole>
      <Pole label="Preferencje producentów">
        <Input
          value={s8.preferencje_producenci ?? ""}
          onChange={(e) => ustaw("s8", { preferencje_producenci: e.target.value })}
          placeholder="np. bez preferencji / tylko sprawdzone marki"
        />
      </Pole>
      <Pole label="Estetyka">
        <KafleRadio
          kolumny={3}
          opcje={[
            { wartosc: "full_black", label: "Full black", opis: "czarne panele i rama" },
            { wartosc: "standard", label: "Standard", opis: "srebrna rama, tańsze" },
            { wartosc: "bez_znaczenia", label: "Bez znaczenia" },
          ]}
          wartosc={s8.estetyka}
          onChange={(w) => ustaw("s8", { estetyka: w })}
        />
      </Pole>
      <Pole label="Uwagi">
        <TextArea
          value={s8.uwagi ?? ""}
          onChange={(e) => ustaw("s8", { uwagi: e.target.value })}
        />
      </Pole>
    </div>
  );
}

// — Sekcja 9: dokumentacja — checklista kompletności —

const CHECKLISTA_9: { klucz: keyof Sekcja9Dokumentacja; label: string }[] = [
  { klucz: "zdjecia_dach", label: "Zdjęcia dachu (2–3 ujęcia)" },
  { klucz: "zdjecie_licznik", label: "Zdjęcie licznika" },
  { klucz: "zdjecie_rozdzielnica", label: "Zdjęcie rozdzielnicy" },
  { klucz: "zdjecie_miejsce_falownik", label: "Zdjęcie miejsca na falownik / magazyn" },
  { klucz: "zdjecia_przeszkody", label: "Zdjęcia przeszkód / zacienienia" },
  { klucz: "rachunek_roczny", label: "Roczny rachunek / rozliczenie prosumenckie" },
  { klucz: "mapka_dzialki", label: "Mapka działki" },
  { klucz: "wczesniejsze_oferty", label: "Wcześniejsze oferty konkurencji" },
];

export function Sekcja9(props: SekcjaProps) {
  const { dane, ustaw, wywiadId, pliki, odswiezPliki } = props;
  const s9 = dane.s9 ?? {};
  const def = SEKCJE[9];
  const zdjecia = pliki.filter((p) => p.typ === "zdjecie").length;
  const dokumenty = pliki.filter((p) => p.typ === "dokument").length;
  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-navy-800/60 px-4 py-3 font-mono text-sm text-ink-300">
        W wywiadzie: {zdjecia} zdjęć · {dokumenty} dokumentów
      </div>
      <div className="space-y-2.5">
        {CHECKLISTA_9.map((c) => (
          <Kafel
            key={c.klucz}
            aktywny={!!s9[c.klucz]}
            onClick={() =>
              ustaw("s9", { [c.klucz]: !s9[c.klucz] } as Partial<Sekcja9Dokumentacja>)
            }
            className="w-full"
          >
            <span className="flex items-center gap-3">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 text-sm ${
                  s9[c.klucz] ? "border-gold-500 bg-gold-500 text-navy-950" : "border-navy-500"
                }`}
              >
                {s9[c.klucz] ? "✓" : ""}
              </span>
              {c.label}
            </span>
          </Kafel>
        ))}
      </div>
      <FotoCapture
        wywiadId={wywiadId}
        sekcja={9}
        podpowiedzi={def.zdjecia ?? []}
        pliki={pliki}
        onChange={odswiezPliki}
      />
      <DocUpload
        wywiadId={wywiadId}
        sekcja={9}
        podpowiedzi={def.dokumenty ?? []}
        pliki={pliki}
        onChange={odswiezPliki}
      />
    </div>
  );
}

// — Sekcja 10: przyłącze —

export function Sekcja10({ dane, ustaw }: SekcjaProps) {
  const s10 = dane.s10 ?? {};
  return (
    <div className="space-y-6">
      <Pole label="Numer PPE (z rachunku)" brak={!s10.numer_ppe}>
        <Input
          value={s10.numer_ppe ?? ""}
          onChange={(e) => ustaw("s10", { numer_ppe: e.target.value })}
          placeholder="PL_…"
          className="font-mono"
        />
      </Pole>
      <Pole label="Numer licznika">
        <Input
          value={s10.numer_licznika ?? ""}
          onChange={(e) => ustaw("s10", { numer_licznika: e.target.value })}
          className="font-mono"
        />
      </Pole>
      <Pole label="Ograniczenia mocy przyłączeniowej">
        <TextArea
          value={s10.ograniczenia_mocy ?? ""}
          onChange={(e) => ustaw("s10", { ograniczenia_mocy: e.target.value })}
          placeholder="np. moc przyłączeniowa 14 kW, ewentualny wniosek o zwiększenie…"
        />
      </Pole>
    </div>
  );
}

// — Sekcja 11: budżet —

export function Sekcja11({ dane, ustaw }: SekcjaProps) {
  const s11 = dane.s11 ?? {};
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Pole label="Budżet od [zł]">
          <Input
            type="number"
            inputMode="numeric"
            value={s11.budzet_od ?? ""}
            onChange={(e) => ustaw("s11", { budzet_od: num(e.target.value) })}
            placeholder="np. 40 000"
          />
        </Pole>
        <Pole label="Budżet do [zł]">
          <Input
            type="number"
            inputMode="numeric"
            value={s11.budzet_do ?? ""}
            onChange={(e) => ustaw("s11", { budzet_do: num(e.target.value) })}
            placeholder="np. 60 000"
          />
        </Pole>
      </div>
      <Pole label="Finansowanie">
        <KafleRadio
          opcje={[
            { wartosc: "gotowka", label: "Gotówka" },
            { wartosc: "kredyt", label: "Kredyt" },
            { wartosc: "leasing", label: "Leasing", opis: "firmy" },
            { wartosc: "mieszane", label: "Mieszane" },
          ]}
          wartosc={s11.finansowanie}
          onChange={(w) => ustaw("s11", { finansowanie: w })}
        />
      </Pole>
      <Pole label="Zainteresowanie programami wsparcia">
        <KafleMulti
          opcje={(Object.keys(DOTACJA_LABEL) as (keyof typeof DOTACJA_LABEL)[]).map((d) => ({
            wartosc: d,
            label: DOTACJA_LABEL[d],
          }))}
          wartosci={s11.dotacje ?? []}
          onChange={(w) => ustaw("s11", { dotacje: w })}
        />
      </Pole>
    </div>
  );
}

// — Sekcja 12: podsumowanie i kolejne kroki —

export function Sekcja12({ dane, ustaw }: SekcjaProps) {
  const s12 = dane.s12 ?? {};
  const zadania = s12.zadania_followup ?? [];
  return (
    <div className="space-y-6">
      <Pole label="Ustalenia z klientem" brak={!s12.ustalenia}>
        <TextArea
          rows={5}
          value={s12.ustalenia ?? ""}
          onChange={(e) => ustaw("s12", { ustalenia: e.target.value })}
          placeholder="co uzgodniono: zakres, wariant, kolejne kroki…"
        />
      </Pole>
      <Pole label="Termin przygotowania oferty" brak={!s12.termin_oferty}>
        <Input
          type="date"
          value={s12.termin_oferty ?? ""}
          onChange={(e) => ustaw("s12", { termin_oferty: e.target.value })}
        />
      </Pole>
      <Pole label="Zadania follow-up (utworzą się przy zapisie wywiadu)">
        <KafleMulti
          opcje={(Object.keys(TYP_ZADANIA_LABEL) as TypZadania[]).map((t) => ({
            wartosc: t,
            label: TYP_ZADANIA_LABEL[t],
          }))}
          wartosci={zadania}
          onChange={(w) => ustaw("s12", { zadania_followup: w })}
        />
      </Pole>
    </div>
  );
}

export const KOMPONENTY_SEKCJI: ((props: SekcjaProps) => React.ReactElement)[] = [
  Sekcja0,
  Sekcja1,
  Sekcja2,
  Sekcja3,
  Sekcja4,
  Sekcja5,
  Sekcja6,
  Sekcja7,
  Sekcja8,
  Sekcja9,
  Sekcja10,
  Sekcja11,
  Sekcja12,
];
