# Plan Projektu Strony Internetowej - Voltri

## 1. Analiza i Zakres Projektu

### 1.1 Profil Firmy

**Voltri** - firma z branży elektromobilności i inteligentnych systemów energetycznych. Pozycjonowanie: premium B2C + B2B, nowoczesna technologia, zaufanie i niezawodność.

**Główne linie produktowe (założone):**
- Stacje ładowania EV (domowe i komercyjne)
- Panele fotowoltaiczne i systemy magazynowania energii
- Inteligentne zarządzanie energią (smart home/grid)
- Usługi instalacji i serwisu

### 1.2 Cele Biznesowe

| Cel | Metryka sukcesu | Termin |
|-----|-----------------|--------|
| Generowanie leadów B2C | 150 zapytań/miesiąc | 3 mies. po launchu |
| Generowanie leadów B2B | 30 zapytań/miesiąc | 3 mies. po launchu |
| Wzrost ruchu organicznego | +40% MoM przez 6 mies. | 6 mies. |
| Konwersja landing page | Min. 3.5% | Na launch |
| Brand awareness | 10k uniq. visitors/mies. | 6 mies. |

### 1.3 Grupy Docelowe

**Persona 1 - "Świadomy Właściciel Domu" (B2C)**
- Wiek: 32-55 lat
- Właściciel domu lub mieszkania
- Posiada lub planuje zakup samochodu elektrycznego
- Motywacja: oszczędności na rachunkach, ekologia, niezależność energetyczna
- Ból: skomplikowane przepisy, niejasne koszty, wybór dostawcy
- Device: 60% mobile, 40% desktop

**Persona 2 - "Menedżer ds. Infrastruktury" (B2B)**
- Wiek: 35-55 lat
- Zarządca nieruchomości komercyjnych, hoteli, galerii, firm flotowych
- Motywacja: wartość dodana dla klientów, redukcja kosztów operacyjnych, ESG
- Ból: skalowalność rozwiązań, ROI, integracja z systemami
- Device: 70% desktop, 30% mobile

**Persona 3 - "Deweloper / Architekt"**
- Projektuje nowe inwestycje mieszkaniowe lub komercyjne
- Szuka partnera technicznego od fazy projektowania
- Device: 80% desktop

### 1.4 KPI i Metryki Śledzenia

**Metryki pozyskiwania:**
- Organic Search Traffic (Google Analytics 4)
- Paid Traffic CTR i CPC (Google Ads)
- Social Traffic (Meta, LinkedIn)

**Metryki zaangażowania:**
- Avg. Session Duration > 2:30 min
- Bounce Rate < 45%
- Pages per Session > 3.2
- Scroll Depth > 70% na stronach produktowych

**Metryki konwersji:**
- Form Submission Rate
- CTA Click Rate per page
- Lead Quality Score (CRM integration)
- Cost per Lead

---

## 2. Architektura Informacji

### 2.1 Mapa Strony (Sitemap)

```
voltri.pl/
├── / (Strona Główna)
├── /produkty/
│   ├── /ladowarki-ev/
│   │   ├── /domowe/
│   │   └── /komercyjne/
│   ├── /fotowoltaika/
│   │   ├── /instalacje-domowe/
│   │   └── /instalacje-komercyjne/
│   ├── /magazynowanie-energii/
│   └── /smart-energy/
├── /uslugi/
│   ├── /instalacja/
│   ├── /serwis-gwarancja/
│   ├── /konsultacja/
│   └── /monitoring-24-7/
├── /rozwiazania/
│   ├── /dla-domu/
│   ├── /dla-biznesu/
│   ├── /dla-dewelopera/
│   └── /dla-floty/
├── /o-nas/
│   ├── /misja-wartosci/
│   ├── /zespol/
│   └── /certyfikaty/
├── /realizacje/
├── /blog/
│   └── /[slug]
├── /kalkulator/
├── /kontakt/
├── /wycena/
├── /kariera/
├── /polityka-prywatnosci/
└── /regulamin/
```

### 2.2 Hierarchia Treści Per Strona

**Strona Główna (`/`)**
1. Hero - headline + subheadline + dwa CTA + animacja ładowania energii
2. Pasek zaufania - logotypy certyfikatów/partnerów
3. Sekcja "Nasze rozwiązania" - 4 kafelki (produkty)
4. Liczniki - instalacje, klientów, MWh zaoszczędzonej energii
5. Sekcja "Jak to działa" - 3-etapowy proces
6. Featured Case Study - wyróżniona realizacja
7. Referencje - carousel z opiniami klientów
8. Blog preview - 3 ostatnie wpisy
9. CTA Banner - "Oblicz swoje oszczędności"
10. Footer

**Strona Produktu - Ładowarki EV Domowe (`/produkty/ladowarki-ev/domowe/`)**
1. Hero z breadcrumb
2. Przegląd produktów - grid kart z filtrami (moc, złącze, smart features)
3. Sekcja porównania modeli - tabela
4. USP bloki - "Dlaczego Voltri"
5. Specyfikacje techniczne - accordion
6. Certyfikaty i standardy
7. Proces zamówienia - 4 kroki
8. FAQ - accordion
9. Powiązane produkty
10. CTA do wyceny

**Strona Rozwiązania Dla Biznesu (`/rozwiazania/dla-biznesu/`)**
1. Hero z B2B messaging
2. Branże - grid kart (hotele, galerie, biurowce, floty)
3. Benefity finansowe - ROI calculator preview
4. Case Studies - 3 wyróżnione
5. Proces wdrożenia B2B
6. Referencje biznesowe
7. Team dedykowany B2B
8. CTA - "Umów konsultację"

---

## 3. Stack Technologiczny

### 3.1 Decyzje Technologiczne

**Framework Frontend: Next.js 14+ (App Router)**

Uzasadnienie:
- SSG dla stron statycznych (produkty, o nas) = szybkość + SEO
- SSR dla stron dynamicznych (blog, realizacje z CMS)
- ISR (Incremental Static Regeneration) dla bloga - odświeżanie co 60 sek bez rebuild
- Wbudowany Image Optimization (next/image) - krytyczne dla wydajności
- Doskonała integracja z Vercel
- React Server Components redukują JS bundle

**Język: TypeScript**

Uzasadnienie: type safety, lepsza maintainability, onboarding nowych deweloperów.

**Styling: Tailwind CSS + shadcn/ui**

Uzasadnienie:
- Tailwind: utility-first, brak CSS bloat, świetna responsywność
- shadcn/ui: dostępne (a11y), customizowalne komponenty bazowe (nie dependency - kopiowane do projektu)
- Żadnych runtime CSS-in-JS (Styled Components) - lepszy performance

**Animacje: Framer Motion**

Uzasadnienie: deklaratywne, wydajne, doskonała integracja z React. Dla efektów energetycznych (pulsowanie, przepływ prądu).

**CMS: Contentful (headless)**

Uzasadnienie:
- Dojrzały, stabilny headless CMS
- Bogaty Content Model API
- Wbudowany CDN dla assetów
- Podgląd treści (Preview Mode)
- Webhook triggering Vercel deploy przy publikacji
- Alternatywa: Sanity.io (lepsza DX, droższy przy skalowaniu)

**Formularze: React Hook Form + Zod**

Uzasadnienie: minimalna bundle size, wydajna walidacja, schema-first validation z Zod.

**Baza danych / Backend (dla kalkulatora i leadów): Supabase**

Uzasadnienie:
- PostgreSQL + REST/GraphQL API out of the box
- Real-time jeśli potrzebne
- Row Level Security
- Darmowy tier na start

**Email: Resend + React Email**

Uzasadnienie: nowoczesne API, React-based szablony emaili.

**Analityka:**
- Google Analytics 4 (via @next/third-parties - lazy load)
- Google Tag Manager (dla elastyczności)
- Microsoft Clarity (heatmapy + session recordings - bezpłatne)

**Hosting: Vercel**

Uzasadnienie:
- Zero-config Next.js deployment
- Edge Network (CDN globalnie)
- Automatic HTTPS
- Preview Deployments na każdy PR

**CRM Integration: HubSpot Free CRM**

**Monitoring: Sentry**

### 3.2 Tablica Technologiczna

| Warstwa | Technologia | Wersja |
|---------|-------------|--------|
| Runtime | Node.js | 20 LTS |
| Framework | Next.js (App Router) | 14.x |
| Język | TypeScript | 5.x |
| Styling | Tailwind CSS | 3.x |
| Komponenty | shadcn/ui | latest |
| Animacje | Framer Motion | 11.x |
| State mgmt | Zustand (lekki) | 4.x |
| Formularze | React Hook Form + Zod | 7.x + 3.x |
| CMS | Contentful | API v10 |
| DB/Backend | Supabase | latest |
| Email | Resend + React Email | latest |
| Hosting | Vercel | - |
| Monitoring | Sentry | 7.x |
| Analytics | GA4 + GTM + Clarity | - |
| Testing | Jest + Playwright | 29.x + 1.x |
| Linting | ESLint + Prettier | 8.x + 3.x |
| Git hooks | Husky + lint-staged | latest |

---

## 4. Design System

### 4.1 Filozofia Designu

**Kierunek wizualny:** "Electric Precision" - technologiczny minimalizm z akcentami energetycznymi. Czystość linii, ciemne tło (dark mode jako default), elektryczne akcenty. Inspiracje: Tesla, Polestar, Wallbox.

**Zasady:**
1. Dark mode primary (energetyczny, premium), light mode jako opcja
2. Kontrast i czytelność ponad dekoracyjność
3. Animacje celowe - nie dekoracyjne (każda animacja komunikuje coś)
4. White space jako element prestiżu

### 4.2 Paleta Kolorów

```css
/* === PRIMARY PALETTE === */
--color-volt-500: #00E5FF;     /* Elektryczny cyan - akcent główny */
--color-volt-400: #40EBFF;     /* Jaśniejszy akcent */
--color-volt-600: #00B8CC;     /* Ciemniejszy akcent */
--color-volt-glow: rgba(0, 229, 255, 0.25);

/* === SECONDARY PALETTE === */
--color-energy-500: #FFD600;   /* Żółty energetyczny - akcent wtórny */
--color-energy-400: #FFE040;
--color-energy-600: #CCA800;

/* === NEUTRAL DARK (Dark Mode Base) === */
--color-dark-950: #050B12;     /* Tło główne */
--color-dark-900: #0A1520;     /* Tło kart */
--color-dark-800: #0F1E2E;     /* Tło sekcji alternatywnych */
--color-dark-700: #162435;     /* Borders, dividers */
--color-dark-600: #1E3045;     /* Hover states */

/* === TEXT === */
--color-text-primary: #F0F8FF;
--color-text-secondary: #8AA8C0;
--color-text-muted: #4A6880;

/* === SEMANTIC === */
--color-success: #00D68F;
--color-warning: #FFD600;
--color-error: #FF4D4D;

/* === GRADIENTS === */
--gradient-hero: linear-gradient(135deg, #050B12 0%, #0A1520 50%, #0F1E2E 100%);
--gradient-volt: linear-gradient(90deg, #00B8CC 0%, #00E5FF 50%, #40EBFF 100%);
--gradient-cta: linear-gradient(135deg, #00E5FF 0%, #00B8CC 100%);
```

### 4.3 Typografia

```css
--font-display: 'Sora', sans-serif;       /* Nagłówki */
--font-body: 'Inter', sans-serif;          /* Treść */
--font-mono: 'JetBrains Mono', monospace; /* Dane techniczne */

/* Type Scale */
--text-xs:   0.75rem;   /* 12px */
--text-sm:   0.875rem;  /* 14px */
--text-base: 1rem;      /* 16px */
--text-lg:   1.125rem;  /* 18px */
--text-xl:   1.25rem;   /* 20px */
--text-2xl:  1.5rem;    /* 24px */
--text-3xl:  1.875rem;  /* 30px */
--text-4xl:  2.25rem;   /* 36px */
--text-5xl:  3rem;      /* 48px - hero mobile */
--text-6xl:  3.75rem;   /* 60px - hero tablet */
--text-7xl:  4.5rem;    /* 72px - hero desktop */
```

Fonty self-hosted przez `next/font/google` (zero layout shift, automatyczny preload).

### 4.4 Komponenty UI - Lista

**Atomy:** Button (variants: primary, secondary, ghost; sizes: sm, md, lg), Badge, Input, Textarea, Select, Checkbox, Toggle, Icon, Spinner, Skeleton, Tooltip, Avatar

**Molekuły:** Card (base, product, case-study, blog, team), FormField, Breadcrumb, Pagination, SearchInput, RatingStars, StatCounter, ProgressBar, AccordionItem

**Organizmy:** Navbar (sticky, mega-menu), Footer (4-kolumnowy), Hero (full-screen + particle animation), ProductCard, TestimonialCard, BlogCard, CaseStudyCard, ContactForm, QuoteForm (wielokrokowy), ROICalculator, CookieBanner, NewsletterBanner, MegaMenu, MobileMenu (drawer)

---

## 5. Struktura Plików i Folderów

```
voltri/
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy-preview.yml
├── public/
│   ├── fonts/
│   ├── images/
│   │   ├── hero/
│   │   ├── products/
│   │   ├── team/
│   │   ├── partners/
│   │   └── og/
│   ├── icons/
│   ├── videos/
│   ├── robots.txt
│   ├── sitemap.xml
│   └── manifest.json
├── src/
│   ├── app/
│   │   ├── (marketing)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── produkty/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── ladowarki-ev/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   ├── domowe/page.tsx
│   │   │   │   │   └── komercyjne/page.tsx
│   │   │   │   ├── fotowoltaika/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   ├── instalacje-domowe/page.tsx
│   │   │   │   │   └── instalacje-komercyjne/page.tsx
│   │   │   │   ├── magazynowanie-energii/page.tsx
│   │   │   │   └── smart-energy/page.tsx
│   │   │   ├── uslugi/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── instalacja/page.tsx
│   │   │   │   ├── serwis-gwarancja/page.tsx
│   │   │   │   ├── konsultacja/page.tsx
│   │   │   │   └── monitoring-24-7/page.tsx
│   │   │   ├── rozwiazania/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── dla-domu/page.tsx
│   │   │   │   ├── dla-biznesu/page.tsx
│   │   │   │   ├── dla-dewelopera/page.tsx
│   │   │   │   └── dla-floty/page.tsx
│   │   │   ├── o-nas/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── misja-wartosci/page.tsx
│   │   │   │   ├── zespol/page.tsx
│   │   │   │   └── certyfikaty/page.tsx
│   │   │   ├── realizacje/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/page.tsx
│   │   │   ├── blog/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/page.tsx
│   │   │   ├── kalkulator/page.tsx
│   │   │   ├── kontakt/page.tsx
│   │   │   ├── wycena/page.tsx
│   │   │   └── kariera/page.tsx
│   │   ├── (legal)/
│   │   │   ├── layout.tsx
│   │   │   ├── polityka-prywatnosci/page.tsx
│   │   │   └── regulamin/page.tsx
│   │   ├── api/
│   │   │   ├── contact/route.ts
│   │   │   ├── quote/route.ts
│   │   │   ├── calculator/route.ts
│   │   │   ├── newsletter/route.ts
│   │   │   └── revalidate/route.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   └── error.tsx
│   ├── components/
│   │   ├── ui/                  # shadcn/ui + custom atomy
│   │   ├── layout/
│   │   │   ├── Navbar/
│   │   │   └── Footer/
│   │   ├── sections/
│   │   │   ├── home/
│   │   │   ├── products/
│   │   │   ├── solutions/
│   │   │   ├── blog/
│   │   │   └── contact/
│   │   ├── features/
│   │   │   ├── calculator/
│   │   │   ├── forms/
│   │   │   └── animations/
│   │   └── common/
│   ├── lib/
│   │   ├── contentful/
│   │   ├── supabase/
│   │   ├── resend/
│   │   ├── analytics/
│   │   └── utils/
│   ├── hooks/
│   ├── stores/
│   ├── types/
│   └── config/
│       ├── navigation.ts
│       ├── site.ts
│       └── constants.ts
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── .env.example
├── tailwind.config.ts
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

## 6. Komponenty i Sekcje - Szczegółowo

### 6.1 Navbar

**Zachowanie:**
- Transparent na hero, solid (dark-900 + backdrop-blur) po scroll > 80px
- Sticky top-0 z-50
- Mega-menu dla "Produkty" i "Rozwiązania" (hover desktop, tap mobile)
- Mobilny hamburger drawer (Radix Dialog / shadcn Drawer) z animacją slide-in

**Struktura desktop (lg+):**
```
[Logo Voltri] | Produkty | Rozwiązania | Usługi | Realizacje | Blog | O nas | [Wycena CTA]
```

**Mega Menu - Produkty:**
```
┌─────────────────────────────────────────────────┐
│  PRODUKTY                                        │
│  ┌──────────────┬──────────────┬──────────────┐ │
│  │ Ładowarki EV │ Fotowoltaika │ Magazyn.     │ │
│  │ > Domowe     │ > Dom.inst.  │  Energii     │ │
│  │ > Kom.       │ > Kom.inst.  │              │ │
│  └──────────────┴──────────────┴──────────────┘ │
│  [Featured: Promocja sezonu - zdjęcie + CTA]    │
└─────────────────────────────────────────────────┘
```

### 6.2 Hero Section (Strona Główna)

**Struktura:**
```
┌─────────────────────────────────────────────────────┐
│ [Particle/Glow BG Animation]                         │
│                                                      │
│   BADGE: "Certyfikowani instalatorzy"                │
│                                                      │
│   Inteligentna energia          [Floating product    │
│   dla Twojego domu              image z glow]        │
│   i firmy.                                           │
│                                                      │
│   Ładowarki EV, fotowoltaika                        │
│   i zarządzanie energią                             │
│   w jednym miejscu.                                 │
│                                                      │
│   [Sprawdź produkty]  [Bezpłatna wycena]            │
│                                                      │
│   ✓ Instalacja w 7 dni  ✓ 10 lat gwarancji         │
│   ✓ Własny serwis                                   │
└─────────────────────────────────────────────────────┘
```

**Animacja hero:**
- Canvas particle system - punkty połączone liniami (symulacja sieci energetycznej)
- Kolor: `--color-volt-500` z opacity 0.15-0.4
- Delikatny ruch parallax przy ruchu myszy
- Fallback: statyczny gradient dla `prefers-reduced-motion`

### 6.3 Stats Section

Animowane liczniki uruchamiane przez Intersection Observer:
```
[  2,500+  ]  [  15 MWh  ]  [  98%  ]  [  7 dni  ]
  Instalacji   Zaoszczędzonej  Satysfakcji  Średni czas
               energii rocznie  klientów    instalacji
```

### 6.4 ROI Kalkulator (`/kalkulator/`)

**Krok 1 - Dane wejściowe:**
- Typ instalacji (radio: Dom / Firma)
- Obecne zużycie energii [kWh/rok] (slider + input)
- Cena za kWh z sieci (auto-fill, edytowalny)
- Czy masz EV? (toggle)
- Roczny przebieg EV [km] (conditional - slider)
- Nasłonecznienie regionu (select: województwo)

**Krok 2 - Parametry systemu:**
- Moc instalacji PV [kWp] (slider: 3-50 kWp)
- Czy z magazynem energii? (toggle)
- Pojemność magazynu [kWh] (conditional)
- Ładowarka EV (optional toggle)
- Typ dofinansowania (select: Mój Prąd 5.0, gminne, brak)

**Wyniki:**
```
┌─────────────────────────────────────────────────┐
│ Twoje szacowane oszczędności                     │
│                                                  │
│ Roczne oszczędności: [  4,800 PLN  ]            │
│ Zwrot z inwestycji:  [  6.2 lat    ]            │
│ Redukcja CO₂:        [ 2.4 tony/rok ]           │
│                                                  │
│ [Wykres: linia zwrotu inwestycji - 20 lat]      │
│                                                  │
│ [Pobierz raport PDF]  [Poproś o wycenę]         │
└─────────────────────────────────────────────────┘
```

### 6.5 Formularz Wyceny (Multi-step)

- **Krok 1/4** - Typ klienta (radio cards): Dom jednorodzinny / Mieszkanie / Firma / Deweloper
- **Krok 2/4** - Produkty (checkboxy z ikonami): Ładowarka EV / Fotowoltaika / Magazyn energii / Smart Energy
- **Krok 3/4** - Szczegóły (conditional fields w zależności od kroków wcześniejszych)
- **Krok 4/4** - Dane kontaktowe: Imię, Nazwisko, Email, Telefon, Kod pocztowy, RODO checkbox

---

## 7. Responsywność - Podejście Mobile-First

### 7.1 Breakpointy

```typescript
// tailwind.config.ts
screens: {
  'xs':  '375px',   // Mały telefon (iPhone SE)
  'sm':  '640px',   // Duży telefon
  'md':  '768px',   // Tablet portrait
  'lg':  '1024px',  // Tablet landscape / małe laptop
  'xl':  '1280px',  // Desktop
  '2xl': '1536px',  // Duży desktop
  '3xl': '1920px',  // 4K
}
```

### 7.2 Grid System

| Breakpoint | Kolumny | Padding |
|-----------|---------|---------|
| Mobile (xs-sm) | 1 kolumna | 16px |
| Tablet (md) | 2 kolumny | 24px |
| Desktop (lg) | 3-4 kolumny | 32px |
| Wide (xl+) | max-width: 1280px | auto |

### 7.3 Strategie Responsywności Per Komponent

**Navbar:**
- Mobile: Logo + hamburger button, pełnoekranowy drawer
- Desktop (lg+): Pełna nawigacja pozioma + mega-menu

**Hero:**
- Mobile: Stacked (tekst na górze, obraz pod), font-size: 3rem, single CTA
- Tablet: Side by side, font-size: 3.75rem
- Desktop: Full layout, font-size: 4.5rem, dual CTA, animacja particle

**Product Grid:** 1 col → 2 col → 3 col → 4 col

**Footer:**
- Mobile: Single column, accordion dla sekcji
- Desktop: 4 col

**Navigation Touch Targets:** Min. 44x44px (WCAG 2.5.5)

### 7.4 Obrazy Responsywne

```tsx
<Image
  src={src}
  alt={alt}
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
  priority={isAboveFold}
  placeholder="blur"
  blurDataURL={blurPlaceholder}
/>
```

---

## 8. SEO i Wydajność

### 8.1 SEO Techniczne

**Metadane - każda strona:**
```typescript
export const metadata: Metadata = {
  title: { default: 'Voltri', template: '%s | Voltri' },
  description: '...',
  openGraph: { type: 'website', locale: 'pl_PL' },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: pageUrl },
  robots: { index: true, follow: true },
};
```

**Structured Data (JSON-LD) per sekcja:**
- `Organization` - na każdej stronie (root layout)
- `LocalBusiness` - strona kontaktowa
- `Product` - strony produktowe
- `FAQPage` - strony z FAQ
- `BlogPosting` - artykuły bloga
- `BreadcrumbList` - wszystkie podstrony
- `AggregateRating` - strony produktowe

**robots.txt:**
```
User-agent: *
Allow: /
Disallow: /api/
Sitemap: https://voltri.pl/sitemap.xml
```

### 8.2 Core Web Vitals - Cele

| Metryka | Cel | Strategia |
|---------|-----|-----------|
| LCP | < 2.0s | Preload hero image, SSG, CDN |
| FID/INP | < 100ms | Minimalizacja JS, RSC, lazy load |
| CLS | < 0.1 | Explicit image dimensions, font-display: swap |
| TTFB | < 200ms | Vercel Edge, ISR, CDN |
| FCP | < 1.5s | Critical CSS inline, preload fonts |

### 8.3 Optymalizacje Wydajności

- **JS Bundle:** Next.js automatic code splitting, dynamic imports dla ROICalculator i ElectricParticles
- **Obrazy:** WebP/AVIF (next/image), lazy loading, priority dla LCP image
- **Fonty:** `next/font/google` z `display: 'swap'`, preload
- **CSS:** Tailwind PurgeCSS w produkcji, Critical CSS inline
- **Third-party scripts:** GTM via `@next/third-parties` (lazy after hydration)

### 8.4 Content SEO - Blog Calendar (pierwsze 3 mies.)

1. "Ładowarka do samochodu elektrycznego - poradnik 2025"
2. "Ile kosztuje instalacja fotowoltaiczna w 2025?"
3. "Mój Prąd 5.0 - jak złożyć wniosek?"
4. "Czas zwrotu z fotowoltaiki - kalkulator krok po kroku"
5. "OCPP vs autorskie protokoły - porównanie ładowarek"
6. "Case study: Hotel 4* - 80 stanowisk ładowania EV"

---

## 9. Plan Wdrożenia

### Etap 0: Przygotowanie (Tydzień 1-2)

- Kickoff meeting - walidacja założeń, zbieranie assetów (logo, zdjęcia, teksty)
- Setup środowiska: repo GitHub, Vercel, Contentful, Supabase
- Setup CI/CD: GitHub Actions (lint + test + deploy preview)
- Ustalenie Content Modeli w Contentful
- Wireframe'y kluczowych stron (Figma)

**Kamień milowy M0:** Środowisko gotowe, wireframy zatwierdzone

### Etap 1: Design System i Fundament (Tydzień 3-4)

- Implementacja Design Tokens
- Komponenty atomowe (Button, Input, Badge, Card)
- Navbar + Footer (desktop i mobile)
- Root Layout + Marketing Layout
- Custom 404 i Error pages

**Kamień milowy M1:** Design System gotowy, Navbar + Footer działające na każdym breakpoincie

### Etap 2: Strony Główne i Produktowe (Tydzień 5-8)

- Strona Główna (wszystkie sekcje, animacje)
- Strona Produkty + 6 podstron produktowych
- Strona Rozwiązania + 4 podstrony

**Kamień milowy M2:** Strona główna i sekcja produktów gotowe do testów klienta

### Etap 3: Blog, Realizacje, CMS Integration (Tydzień 9-11)

- Integracja Contentful (Blog, Case Studies, Team Members)
- Listing blog + single post (MDX rendering)
- Listing realizacji + single case study
- ISR konfiguracja (revalidate webhook)
- Strona O nas

**Kamień milowy M3:** CMS działa end-to-end, klient może samodzielnie edytować treści

### Etap 4: Formularze, Kalkulator, Integracje (Tydzień 12-14)

- Formularz kontaktowy + API route + email Resend + CRM HubSpot
- Strona Kontakt z mapą
- Formularz wyceny (multi-step) + integracja z HubSpot
- Kalkulator ROI + Supabase

**Kamień milowy M4:** Wszystkie formy konwersji działające end-to-end

### Etap 5: Usługi, Kariera, SEO (Tydzień 15-16)

- Strony Usługi (4 podstrony)
- Strona Kariera
- Strony prawne (Polityka prywatności, Regulamin)
- Cookie Banner (RODO)
- Sitemap dynamiczny, Structured Data JSON-LD
- Audit SEO techniczne

**Kamień milowy M5:** Strona kompletna treściowo, SEO baseline gotowy

### Etap 6: Testy, Optymalizacja, Launch (Tydzień 17-18)

**Tydzień 17 - Testy:**
- Cross-browser (Chrome, Firefox, Safari, Edge)
- Cross-device (iPhone, Android, iPad, Desktop)
- Playwright E2E: formularze, nawigacja, kalkulator
- Lighthouse audit (cel: 90+ wszystkie kategorie)
- Accessibility audit (axe-core, screen reader)

**Tydzień 18 - Produkcja:**
- DNS setup + SSL (Vercel automatyczne)
- Google Search Console + Analytics 4 weryfikacja
- GTM setup z eventami
- Sentry production setup
- Final content review
- **LAUNCH**

**Kamień milowy M6: LAUNCH**

### Podsumowanie Harmonogramu

```
Tydz. 1-2:  [ETAP 0] Przygotowanie         ██████
Tydz. 3-4:  [ETAP 1] Design System         ████████
Tydz. 5-8:  [ETAP 2] Strony główne         ████████████████
Tydz. 9-11: [ETAP 3] CMS + Blog            ████████████
Tydz. 12-14:[ETAP 4] Formularze            ████████████
Tydz. 15-16:[ETAP 5] Usługi + SEO         ████████
Tydz. 17-18:[ETAP 6] Testy + Launch        ████████
─────────────────────────────────────────────────────
TOTAL: 18 tygodni (~4.5 miesiąca) - 1 deweloper fullstack
       12 tygodni - możliwe przy 2 deweloperach
```

**Estymacja godzin:**

| Obszar | Godziny |
|--------|---------|
| Design System + Layout | 40h |
| Strony + sekcje | 80h |
| CMS Integration | 30h |
| Formularze + API | 40h |
| Animacje | 20h |
| SEO + Performance | 20h |
| Testy + debugging | 30h |
| DevOps + CI/CD | 15h |
| Meetings + komunikacja | 20h |
| **RAZEM** | **~295h** |

---

## 10. Checklista Gotowości do Launchu

### Pre-launch - Techniczne

**DNS i Hosting:**
- [ ] Domena `voltri.pl` wskazuje na Vercel
- [ ] SSL certyfikat aktywny
- [ ] www → non-www redirect (lub odwrotnie, konsekwentnie)
- [ ] HTTP → HTTPS redirect

**SEO Podstawowe:**
- [ ] `<title>` unikalne na każdej stronie
- [ ] Meta description na każdej stronie (150-160 znaków)
- [ ] Canonical URL na każdej stronie
- [ ] robots.txt dostępny i poprawny
- [ ] sitemap.xml dostępny i zwalidowany
- [ ] OpenGraph tags na każdej stronie
- [ ] Structured Data JSON-LD (Organization, Product, FAQ, Blog)
- [ ] Google Search Console zweryfikowane
- [ ] Strona nie jest blokowana przez noindex

**Analityka:**
- [ ] Google Analytics 4 zbiera dane
- [ ] GTM kontener zainstalowany i opublikowany
- [ ] Konwersje skonfigurowane (form submission, CTA click)
- [ ] Microsoft Clarity zainstalowany
- [ ] Sentry - testowy error widoczny w dashboardzie

**Formularze:**
- [ ] Formularz kontaktowy: email dochodzi (nadawca + klient)
- [ ] Formularz wyceny: wszystkie 4 kroki, email i HubSpot deal się tworzy
- [ ] Newsletter: zapis działa, email powitalny wysyłany
- [ ] Kalkulator: wyniki poprawne dla 3 testowych scenariuszy
- [ ] Walidacja frontend i API (Zod) działa
- [ ] Rate limiting na API routes
- [ ] Honeypot na formularzach (ochrona przed spamem)

**Wydajność:**
- [ ] Lighthouse Performance ≥ 90 (mobile)
- [ ] Lighthouse Performance ≥ 95 (desktop)
- [ ] Lighthouse SEO = 100
- [ ] Lighthouse Accessibility ≥ 90
- [ ] LCP < 2.5s (mobile), CLS < 0.1, INP < 200ms
- [ ] Wszystkie obrazy w WebP/AVIF
- [ ] Fonty preloadowane

**Kod:**
- [ ] Brak `console.error` w produkcji
- [ ] Brak broken links
- [ ] TypeScript bez błędów (`tsc --noEmit`)
- [ ] ESLint bez błędów
- [ ] `npm audit` bez critical/high

### Pre-launch - Treść

- [ ] Wszystkie placeholder teksty zastąpione prawdziwą treścią
- [ ] Dane kontaktowe poprawne (telefon, email, adres)
- [ ] NIP, REGON, KRS firmy w stopce/regulaminie
- [ ] Opisy produktów z poprawnymi danymi technicznymi
- [ ] Blog: min. 3 artykuły opublikowane
- [ ] Realizacje: min. 3 case studies opublikowane
- [ ] Polityka prywatności: aktualna, zgodna z RODO
- [ ] Cookie Banner: działa, blokuje trackingi przed wyrażeniem zgody

### Pre-launch - UX i Funkcjonalność

**Cross-browser:** Chrome, Firefox, Safari, Edge

**Cross-device:** iPhone SE (375px), iPhone 14 Pro (390px), iPad (768px), MacBook 13" (1280px), Desktop 1920px

**Accessibility:**
- [ ] Skip-to-content link obecny
- [ ] Focus styles widoczne
- [ ] Alt text na wszystkich obrazach
- [ ] ARIA labels na ikonowych przyciskach
- [ ] Kontrast kolorów spełnia WCAG AA (4.5:1)
- [ ] Keyboard navigation działa przez całą stronę
- [ ] Animacje wyłączone przy `prefers-reduced-motion`

### Post-launch (pierwsze 48h)

- [ ] Zainicjować crawl Google Search Console
- [ ] Zweryfikować dane w GA4 Real-time
- [ ] Test formularzów na produkcji (prawdziwy email)
- [ ] Sprawdzić Sentry - zero błędów
- [ ] Sprawdzić logi Vercel - zero 500 errors
- [ ] Backup konfiguracji (Vercel ENV vars export)
- [ ] Przekazać dostępy: Vercel, Contentful, Supabase, GA4, GSC, HubSpot

---

## Zmienne Środowiskowe (`.env.example`)

```bash
# Contentful
CONTENTFUL_SPACE_ID=
CONTENTFUL_ACCESS_TOKEN=
CONTENTFUL_PREVIEW_ACCESS_TOKEN=
CONTENTFUL_REVALIDATE_SECRET=

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Resend
RESEND_API_KEY=
RESEND_FROM_EMAIL=noreply@voltri.pl
RESEND_NOTIFY_EMAIL=kontakt@voltri.pl

# HubSpot
HUBSPOT_API_KEY=

# App
NEXT_PUBLIC_SITE_URL=https://voltri.pl
NEXT_PUBLIC_GTM_ID=
NEXT_PUBLIC_GA_ID=
SENTRY_DSN=
SENTRY_ORG=
SENTRY_PROJECT=
CRON_SECRET=
```

---

## Priorytety przy Ograniczonym Budżecie

Jeśli trzeba ograniczyć zakres - usuwać w tej kolejności:
1. Smart Energy podstrona (połączyć z Magazynowaniem)
2. Strona Kariera (prosta strona tekstowa)
3. Animacja particle w Hero (zastąpić statycznym gradientem)
4. Multi-step Quote Form (zastąpić prostym formularzem)
5. Kalkulator ROI (prosta wersja lub embed zewnętrznego narzędzia)
6. Strony Dla Dewelopera i Dla Floty (łączyć z Dla Biznesu)
