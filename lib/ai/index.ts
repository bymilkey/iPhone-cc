// Wymienne adaptery AI (server-side, używane w route handlerach).
// Transkrypcja: OpenAI Whisper (język polski). Podsumowanie: Claude API.
// Bez skonfigurowanych kluczy zwracamy treści przykładowe, żeby aplikacja
// działała w trybie demo — punkt integracji pozostaje ten sam.

const PRZYKLADOWY_TRANSKRYPT_DEMO = `[Transkrypt demo — skonfiguruj OPENAI_API_KEY, aby włączyć Whisper]
[Doradca] Dzień dobry, przejdźmy przez najważniejsze ustalenia.
[Klient] Interesuje nas instalacja z magazynem energii i backupem najważniejszych obwodów.
[Doradca] Przy Państwa zużyciu proponuję około sześciu kilowatów mocy i magazyn jedenaście i pół kilowatogodziny.
[Klient] Prosimy też o wyliczenie dotacji z programu Mój Prąd.
[Doradca] Oczywiście, wszystko znajdzie się w ofercie, wyślę ją do piątku.`;

export interface AdapterTranskrypcji {
  transkrybuj(audio: Blob): Promise<string>;
}

export interface AdapterPodsumowania {
  podsumuj(transkrypt: string): Promise<string>;
}

class WhisperAdapter implements AdapterTranskrypcji {
  async transkrybuj(audio: Blob): Promise<string> {
    const klucz = process.env.OPENAI_API_KEY;
    if (!klucz) return PRZYKLADOWY_TRANSKRYPT_DEMO;
    const form = new FormData();
    form.append("file", audio, "rozmowa.webm");
    form.append("model", "whisper-1");
    form.append("language", "pl");
    const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${klucz}` },
      body: form,
    });
    if (!res.ok) {
      throw new Error(`Whisper: ${res.status} ${await res.text()}`);
    }
    const json = (await res.json()) as { text: string };
    return json.text;
  }
}

class ClaudeAdapter implements AdapterPodsumowania {
  async podsumuj(transkrypt: string): Promise<string> {
    const klucz = process.env.ANTHROPIC_API_KEY;
    if (!klucz) {
      return (
        "Podsumowanie demo (skonfiguruj ANTHROPIC_API_KEY):\n" +
        "• Klient zainteresowany PV z magazynem energii i backupem wydzielonych obwodów.\n" +
        "• Do wyliczenia dotacja Mój Prąd i ulga termomodernizacyjna.\n" +
        "• Ustalono wysłanie oferty do piątku.\n\n" +
        "Proponowane zadania:\n" +
        "1. Przygotować ofertę (termin: piątek)\n" +
        "2. Oddzwonić po wysłaniu oferty"
      );
    }
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": klucz,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-sonnet-5",
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content:
              "Jesteś asystentem doradcy OZE firmy Voltri. Poniżej transkrypt rozmowy z klientem. " +
              "Wypisz po polsku: (1) kluczowe ustalenia w punktach, (2) parametry techniczne, które padły, " +
              "(3) proponowane zadania follow-up z terminami. Zwięźle.\n\n" +
              transkrypt,
          },
        ],
      }),
    });
    if (!res.ok) {
      throw new Error(`Claude: ${res.status} ${await res.text()}`);
    }
    const json = (await res.json()) as { content: { type: string; text?: string }[] };
    return json.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");
  }
}

export function getAdapterTranskrypcji(): AdapterTranskrypcji {
  return new WhisperAdapter();
}

export function getAdapterPodsumowania(): AdapterPodsumowania {
  return new ClaudeAdapter();
}
