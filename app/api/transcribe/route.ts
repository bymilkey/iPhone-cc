import { getAdapterTranskrypcji } from "@/lib/ai";
import { NextResponse } from "next/server";

// POST /api/transcribe — multipart z polem `audio` (webm/opus).
// Zwraca { transkrypt } — Whisper (PL) lub treść demo bez klucza API.

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const audio = form.get("audio");
    if (!(audio instanceof Blob)) {
      return NextResponse.json({ blad: "Brak pliku audio" }, { status: 400 });
    }
    const transkrypt = await getAdapterTranskrypcji().transkrybuj(audio);
    return NextResponse.json({ transkrypt });
  } catch (e) {
    return NextResponse.json(
      { blad: e instanceof Error ? e.message : "Błąd transkrypcji" },
      { status: 500 }
    );
  }
}
