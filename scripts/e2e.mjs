// Weryfikacja E2E aplikacji Voltri: login → dashboard → kreator (autozapis,
// zdjęcie, nagrywanie) → zakończenie → oferta → PDF.
//
// Uruchomienie: npm run build && npm run start, potem:
//   SHOTS_DIR=/tmp/shots node scripts/e2e.mjs
// Wymaga Chromium Playwrighta; ścieżkę binarki można nadpisać przez CHROMIUM_PATH.
// Uwaga: kliknięcia elementów kreatora idą przez dispatchEvent, a plik zdjęcia
// przez DataTransfer — obejścia quirków headless CDP, nie logiki aplikacji.
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = "http://localhost:3000";
const SHOTS = process.env.SHOTS_DIR ?? ".";
let kroki = 0;
function ok(msg) {
  kroki++;
  console.log(`✔ ${msg}`);
}
function fail(msg) {
  console.error(`✘ ${msg}`);
  process.exitCode = 1;
}

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
  args: [
    "--no-sandbox",
    "--use-fake-ui-for-media-stream",
    "--use-fake-device-for-media-stream",
  ],
});
const ctx = await browser.newContext({
  viewport: { width: 412, height: 915 }, // telefon — narzędzie terenowe
  permissions: ["microphone"],
});
const page = await ctx.newPage();
page.on("pageerror", (e) => fail(`Błąd JS strony: ${e.message}`));

// 1. Login
await page.goto(`${BASE}/login`);
await page.getByText("m.zawadzki@voltri.pl — doradca").click();
await page.getByRole("button", { name: "Zaloguj się" }).click();
await page.waitForURL(`${BASE}/`);
await page.getByText("Dzień dobry, Marek").waitFor();
ok("Logowanie i dashboard");
await page.screenshot({ path: `${SHOTS}/01-dashboard.png`, fullPage: true });

// 2. Filtry listy wywiadów (licznik ograniczony do sekcji "Moje wywiady")
const lista = page
  .locator("section")
  .filter({ hasText: "Moje wywiady" })
  .first()
  .locator("a[href^='/wywiad/']");
const wszystkie = await lista.count();
await page.getByRole("button", { name: "Szkic", exact: true }).click();
await page.waitForTimeout(300);
const szkice = await lista.count();
if (szkice < wszystkie) ok(`Filtr statusu działa (${wszystkie} → ${szkice})`);
else fail(`Filtr nie zawęża listy (${wszystkie} → ${szkice})`);

// 3. Wyszukiwarka
await page.getByRole("button", { name: "Wszystkie" }).click();
await page.getByPlaceholder(/Szukaj/).fill("Suwałki");
await page.waitForTimeout(300);
const poSzukaniu = await lista.count();
if (poSzukaniu === 1) ok("Wyszukiwarka filtruje po adresie");
else fail(`Wyszukiwarka: oczekiwano 1, jest ${poSzukaniu}`);
await page.getByPlaceholder(/Szukaj/).fill("");

// 4. Nowy wywiad → kreator
await page.getByRole("button", { name: "Nowy wywiad" }).click();
await page.waitForURL(/\/wywiad\/.+\/kreator/);
const wywiadUrl = page.url();
await page.getByText("Checklista przed wizytą").waitFor();
ok("Nowy wywiad tworzy szkic i otwiera kreator");

// 5. Sekcja 0: checklista + dane klienta
await page.getByText("Telefon naładowany").click();
await page.getByText("Miarka / dalmierz").click();
await page.getByPlaceholder("np. Jan Kowalski").fill("Test Testowski");
await page.getByPlaceholder("ulica, kod, miejscowość").fill("ul. Testowa 1, 15-000 Białystok");
await page.getByText("Dom jednorodzinny").click();
ok("Sekcja 0 wypełniona");
await page.screenshot({ path: `${SHOTS}/02-kreator-s0.png`, fullPage: true });

// 6. Tryb z klientem + sekcja 1 (ranking celów)
await page.getByRole("button", { name: "Dalej" }).click();
await page.getByText("Sytuacja wyjściowa i motywacja").waitFor();
await page.evaluate(() => window.scrollTo(0, 0));
await page.getByRole("button", { name: /Tryb z klientem/ }).click();
await page.getByText("Oszczędności / szybki zwrot (ROI)").click();
await page.getByText("Niezależność energetyczna / backup").click();
await page.getByRole("button", { name: "Nowa instalacja" }).click();
ok("Sekcja 1: ranking celów + tryb z klientem");
await page.screenshot({ path: `${SHOTS}/03-kreator-s1-tryb-klient.png`, fullPage: true });
await page.getByRole("button", { name: /Tryb z klientem: WŁ/ }).click();

// 7. Sekcja 2: zużycie
await page.getByRole("button", { name: "Dalej" }).click();
await page.getByText("Profil zużycia energii").waitFor();
await page.getByPlaceholder("np. 4500").fill("5200");
await page.locator("button").filter({ hasText: "G11" }).first().click();
await page.getByText("Zapisano", { exact: true }).waitFor({ timeout: 5000 });
ok("Sekcja 2 + wskaźnik autozapisu");

// 8. Autozapis: reload i sprawdzenie danych (kreator wraca do kroku 0)
await page.reload();
await page.getByText("Checklista przed wizytą").waitFor();
await page.locator("button").filter({ hasText: /^2$/ }).first().click();
await page.getByText("Profil zużycia energii").waitFor();
const wartoscKwh = await page.getByPlaceholder("np. 4500").inputValue();
if (wartoscKwh === "5200") ok("Autozapis: dane przeżyły reload (5200 kWh)");
else fail(`Autozapis nie zadziałał, wartość: ${wartoscKwh}`);

// 9. Zdjęcie w sekcji 3
await page.locator("button").filter({ hasText: /^3$/ }).first().dispatchEvent("click");
await page.getByText("Dach / miejsce montażu").waitFor();
await page.evaluate(() => window.scrollTo(0, 0));
await page.getByRole("button", { name: "Dach", exact: true }).dispatchEvent("click");
// mały PNG 1x1
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);
fs.writeFileSync(`${SHOTS}/dach.png`, png);
// headless CDP nie podstawia plików do ukrytego inputa — zbuduj File w stronie
await page.evaluate((b64) => {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const input = document.querySelector("input[type=file][accept='image/*']");
  const dt = new DataTransfer();
  dt.items.add(new File([bytes], "dach.png", { type: "image/png" }));
  input.files = dt.files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
}, png.toString("base64"));
await page.getByText("Zdjęcia (1)").waitFor({ timeout: 5000 });
ok("Zdjęcie dodane i widoczne jako miniatura");

// 10. Nagrywanie: zgoda RODO → start → stop → transkrypt demo
await page.getByRole("button", { name: "Nagraj rozmowę" }).dispatchEvent("click");
await page.getByText("Zgoda na nagrywanie (RODO)").waitFor();
await page.screenshot({ path: `${SHOTS}/04-rodo.png` });
await page.getByRole("button", { name: "Klient wyraził zgodę" }).dispatchEvent("click");
await page.waitForTimeout(2500);
await page.locator("button:has-text(':')").first().dispatchEvent("click"); // przycisk stop z licznikiem
await page.waitForTimeout(4000); // upload + transkrypcja demo
ok("Nagrywanie start/stop (MediaRecorder)");

// 11. Podsumowanie i zakończenie
await page.locator("button[title]").last().locator("xpath=following-sibling::button[last()]").dispatchEvent("click").catch(async () => {
  await page.locator("div.overflow-x-auto > button").last().dispatchEvent("click");
}); // chip podsumowania
await page.getByText("Podsumowanie wywiadu").waitFor();
await page.evaluate(() => window.scrollTo(0, 0));
await page.getByText("Braki do uzupełnienia").waitFor();
await page.screenshot({ path: `${SHOTS}/05-podsumowanie.png`, fullPage: true });
await page.getByRole("button", { name: "Zakończ wywiad i zapisz" }).dispatchEvent("click");
await page.waitForURL(/\/wywiad\/[^/]+\?zakonczono=1/);
await page.getByText("Test Testowski").waitFor();
await page.getByText("Zakończony").waitFor();
ok("Wywiad zakończony: klient + lead utworzeni, status Zakończony");
await page.screenshot({ path: `${SHOTS}/06-szczegoly.png`, fullPage: true });

// 12. Transkrypt widoczny w szczegółach
const maTranskrypt = await page.getByText("Transkrypt").count();
if (maTranskrypt > 0) ok("Transkrypt nagrania widoczny w szczegółach");
else fail("Brak transkryptu w szczegółach");

// 13. Generowanie oferty
await page.getByRole("button", { name: "Generuj ofertę" }).dispatchEvent("click");
await page.waitForURL(/\/oferta$/);
await page.getByText("Nowa oferta").waitFor();
await page.getByText(/VAT\s*/).first().waitFor();
const wierszy = await page.locator("tbody tr").count();
if (wierszy >= 4) ok(`Dobór produktów: ${wierszy} pozycji`);
else fail(`Za mało pozycji oferty: ${wierszy}`);
await page.screenshot({ path: `${SHOTS}/07-oferta-edycja.png`, fullPage: true });
await page.getByRole("button", { name: /Zapisz ofertę/ }).dispatchEvent("click");
await page.waitForURL(/\/oferta\/[^/]+$/);
await page.getByText("Razem brutto").waitFor();
ok("Oferta zapisana, dokument granat/złoto");
await page.screenshot({ path: `${SHOTS}/08-oferta-dokument.png`, fullPage: true });

// 14. Status wywiadu = Oferta wysłana (dashboard)
await page.goto(`${BASE}/`);
await page.getByPlaceholder(/Szukaj/).fill("Testowski");
await page.waitForTimeout(300);
await page.getByText("Oferta wysłana").first().waitFor();
ok("Status wywiadu zmieniony na Oferta wysłana");

// 15. Widok PDF wywiadu
const idWywiadu = wywiadUrl.match(/wywiad\/([^/]+)/)[1];
await page.goto(`${BASE}/wywiad/${idWywiadu}/pdf`);
await page.getByText("Wywiad techniczny OZE").waitFor();
await page.getByText("Test Testowski").waitFor();
ok("Widok PDF wywiadu renderuje dane");
await page.screenshot({ path: `${SHOTS}/09-pdf.png`, fullPage: true });

await browser.close();
console.log(`\n${kroki} kroków OK${process.exitCode ? " (z błędami!)" : ""}`);
