import type { Nawyk, WpisNawyku } from "./types";

export function lokalnaData(date = new Date()): string {
  const rok = date.getFullYear();
  const miesiac = String(date.getMonth() + 1).padStart(2, "0");
  const dzien = String(date.getDate()).padStart(2, "0");
  return `${rok}-${miesiac}-${dzien}`;
}

export function dniWstecz(ile: number, od = new Date()): string[] {
  return Array.from({ length: ile }, (_, index) => {
    const date = new Date(od);
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - ile + index + 1);
    return lokalnaData(date);
  });
}

export function postepNawyku(nawykId: string, wpisy: WpisNawyku[], dni: string[]): number {
  if (dni.length === 0) return 0;
  const wykonane = wpisy.filter(
    (wpis) => wpis.nawyk_id === nawykId && wpis.wykonano && dni.includes(wpis.data)
  ).length;
  return Math.round((wykonane / dni.length) * 100);
}

export function statystykiNawykow(
  nawyki: Nawyk[],
  wpisy: WpisNawyku[],
  dni: string[]
) {
  const wykonaneDzis = wpisy.filter((wpis) => wpis.data === dni[dni.length - 1] && wpis.wykonano).length;
  const lacznie = nawyki.length * dni.length;
  const wykonane = wpisy.filter((wpis) => wpis.wykonano && dni.includes(wpis.data)).length;
  return {
    wykonaneDzis,
    procent: lacznie ? Math.round((wykonane / lacznie) * 100) : 0,
    seria: obliczSerie(wpisy, dni),
  };
}

function obliczSerie(wpisy: WpisNawyku[], dni: string[]): number {
  let seria = 0;
  for (let index = dni.length - 1; index >= 0; index -= 1) {
    const data = dni[index];
    if (!wpisy.some((wpis) => wpis.data === data && wpis.wykonano)) break;
    seria += 1;
  }
  return seria;
}
