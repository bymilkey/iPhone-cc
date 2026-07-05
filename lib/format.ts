// Formatowanie liczb i dat — polskie konwencje.

export function pln(kwota: number): string {
  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency: "PLN",
    minimumFractionDigits: 2,
  }).format(kwota);
}

export function liczba(n: number, miejsca = 0): string {
  return new Intl.NumberFormat("pl-PL", {
    minimumFractionDigits: miejsca,
    maximumFractionDigits: Math.max(miejsca, 2),
  }).format(n);
}

export function dataPl(iso: string): string {
  return new Date(iso).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function dataKrotka(iso: string): string {
  return new Date(iso).toLocaleDateString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function godzina(iso: string): string {
  return new Date(iso).toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function czasNagrania(sekundy: number): string {
  const m = Math.floor(sekundy / 60);
  const s = sekundy % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
