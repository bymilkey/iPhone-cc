import { getAdapterPodsumowania } from "@/lib/ai";
import { NextResponse } from "next/server";

// POST /api/summarize — { transkrypt } → { podsumowanie }.
// Claude API (klucz ANTHROPIC_API_KEY) lub treść demo bez klucza.

export async function POST(req: Request) {
  try {
    const { transkrypt } = (await req.json()) as { transkrypt?: string };
    if (!transkrypt) {
      return NextResponse.json({ blad: "Brak transkryptu" }, { status: 400 });
    }
    const podsumowanie = await getAdapterPodsumowania().podsumuj(transkrypt);
    return NextResponse.json({ podsumowanie });
  } catch (e) {
    return NextResponse.json(
      { blad: e instanceof Error ? e.message : "Błąd podsumowania" },
      { status: 500 }
    );
  }
}
