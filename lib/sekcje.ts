// Definicje 13 sekcji wywiadu Voltri (0–12) — metadane sterujące kreatorem.

export type TagSekcji = "KLIENT" | "DORADCA" | "KLIENT+DORADCA";

export interface DefinicjaSekcji {
  nr: number;
  klucz: `s${number}`;
  tytul: string;
  tag: TagSekcji;
  dlaczego: string; // zwijana pomoc "Dlaczego pytamy"
  zdjecia?: string[]; // podpowiedzi, co sfotografować w tej sekcji
  dokumenty?: string[]; // podpowiedzi uploadu dokumentów
}

export const SEKCJE: DefinicjaSekcji[] = [
  {
    nr: 0,
    klucz: "s0",
    tytul: "Checklista przed wizytą",
    tag: "DORADCA",
    dlaczego:
      "Standard Voltri: dobrze przygotowana wizyta to komplet danych za pierwszym razem — bez drugiego dojazdu. Naładowany telefon to aparat i kompas (Sun Surveyor) do kąta i zacienienia, a roczny rachunek pozwala policzyć realny profil zużycia zamiast zgadywać.",
  },
  {
    nr: 1,
    klucz: "s1",
    tytul: "Sytuacja wyjściowa i motywacja",
    tag: "KLIENT",
    dlaczego:
      "Kolejność celów klienta decyduje o doborze: ROI → maksymalna autokonsumpcja bez przewymiarowania; niezależność → magazyn i backup; przygotowanie pod EV/pompę → zapas mocy. Wiedza o innych wycenach ustawia rozmowę o cenie i zakresie.",
  },
  {
    nr: 2,
    klucz: "s2",
    tytul: "Profil zużycia energii",
    tag: "KLIENT",
    dlaczego:
      "Roczne kWh i rozkład dobowy to podstawa doboru mocy PV i pojemności magazynu. Taryfa (G11/G12/G12W) zmienia opłacalność magazynu, a plany na 2–3 lata (EV, pompa) oznaczają, że projektujemy pod przyszłe, nie obecne zużycie.",
    dokumenty: [
      "Ostatni roczny rachunek lub rozliczenie prosumenckie",
      "Wcześniejsze oferty innych firm (jeśli są)",
    ],
  },
  {
    nr: 3,
    klucz: "s3",
    tytul: "Dach / miejsce montażu",
    tag: "DORADCA",
    dlaczego:
      "Orientacja, kąt i zacienienie przekładają się wprost na uzysk (S vs E/W to różnica rzędu 20%). Pokrycie i stan dachu determinują system montażowy i koszt robocizny; znaczne zacienienie może wymagać optymalizatorów lub montażu gruntowego.",
    zdjecia: [
      "Dach z 2–3 ujęć (całe połacie, z poziomu gruntu)",
      "Przeszkody: kominy, okna dachowe, anteny",
      "Źródła zacienienia: drzewa, sąsiednie budynki",
      "Miejsce montażu gruntowego (jeśli dotyczy)",
    ],
  },
  {
    nr: 4,
    klucz: "s4",
    tytul: "Instalacja elektryczna",
    tag: "DORADCA",
    dlaczego:
      "Falownik 3-fazowy wymaga przyłącza 3-fazowego, a moc umowna ogranicza moc instalacji zgłaszanej do OSD. Stan rozdzielnicy i trasa kabli to realny koszt montażu — lepiej wycenić od razu niż dopłacać na budowie.",
    zdjecia: [
      "Licznik energii (z numerem)",
      "Rozdzielnica główna (otwarta, widoczne zabezpieczenia)",
      "Planowane miejsce na falownik",
      "Planowane miejsce na magazyn energii",
      "Trasa kablowa (przejścia, ściany)",
    ],
  },
  {
    nr: 5,
    klucz: "s5",
    tytul: "Magazyn energii i backup",
    tag: "KLIENT+DORADCA",
    dlaczego:
      "Backup całego domu a wydzielone obwody to zupełnie inna architektura i budżet. LiFePO4 to standard Voltri (bezpieczeństwo, żywotność), a skalowalność pozwala zacząć od mniejszej pojemności i rozbudować po zakupie EV lub pompy.",
  },
  {
    nr: 6,
    klucz: "s6",
    tytul: "Ogrzewanie / pompa ciepła",
    tag: "KLIENT+DORADCA",
    dlaczego:
      "Pompa ciepła podnosi roczne zużycie o kilka tysięcy kWh — jeśli jest w planach, PV projektujemy z zapasem już teraz. Wymiana źródła ciepła otwiera też dotacje (Czyste Powietrze), które zmieniają rachunek całej inwestycji.",
  },
  {
    nr: 7,
    klucz: "s7",
    tytul: "Ładowanie EV",
    tag: "KLIENT+DORADCA",
    dlaczego:
      "Wallbox 11 kW wymaga 3 faz i odpowiedniej mocy umownej. Ładowanie EV nocą faworyzuje taryfę G12/G12W albo magazyn — to wpływa i na dobór, i na argumentację oferty.",
  },
  {
    nr: 8,
    klucz: "s8",
    tytul: "Fotowoltaika — parametry i preferencje",
    tag: "KLIENT+DORADCA",
    dlaczego:
      "Oczekiwania klienta co do mocy i estetyki (full black) konfrontujemy z danymi z sekcji 2–4. Rozbieżność między oczekiwaną mocą a profilem zużycia to najczęstszy powód nietrafionych ofert — lepiej wyjaśnić na miejscu.",
  },
  {
    nr: 9,
    klucz: "s9",
    tytul: "Dokumentacja i zdjęcia",
    tag: "DORADCA",
    dlaczego:
      "Kontrola kompletności przed wyjazdem: brak zdjęcia rozdzielnicy albo rachunku to telefon do klienta i opóźnienie oferty o kilka dni. Ta checklista zamyka sekcje 0–4.",
    zdjecia: [
      "Uzupełnij brakujące zdjęcia z sekcji 3 i 4",
      "Ogólne ujęcie budynku (elewacja frontowa)",
    ],
    dokumenty: ["Mapka działki / zrzut z geoportalu", "Roczny rachunek (jeśli nie dodano wcześniej)"],
  },
  {
    nr: 10,
    klucz: "s10",
    tytul: "Przyłącze i warunki techniczne",
    tag: "DORADCA",
    dlaczego:
      "Numer PPE jest niezbędny do zgłoszenia mikroinstalacji do OSD. Ograniczenia mocy przyłączeniowej mogą wymusić zmniejszenie instalacji albo wniosek o zwiększenie mocy — to trzeba wiedzieć przed ofertą.",
  },
  {
    nr: 11,
    klucz: "s11",
    tytul: "Budżet, finansowanie, dotacje",
    tag: "KLIENT",
    dlaczego:
      "Widełki budżetu pozwalają od razu zaproponować wariant realny zamiast trzech nietrafionych. Mój Prąd, Czyste Powietrze i ulga termomodernizacyjna potrafią obniżyć koszt o kilkadziesiąt procent — doradca, który to policzy, wygrywa z konkurencją.",
  },
  {
    nr: 12,
    klucz: "s12",
    tytul: "Podsumowanie i kolejne kroki",
    tag: "DORADCA",
    dlaczego:
      "Spisane ustalenia i konkretny termin oferty domykają wizytę. Zadania follow-up tworzone od razu nie giną — standard Voltri: klient zna następny krok, zanim doradca wsiądzie do auta.",
  },
];

export const LICZBA_SEKCJI = SEKCJE.length; // 13 sekcji + ekran podsumowania w kreatorze
