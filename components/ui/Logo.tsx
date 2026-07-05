// Logo Voltri: piorun wpisany w celownik.
export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-label="Voltri"
      role="img"
    >
      <circle cx="24" cy="24" r="17" stroke="#d4a843" strokeWidth="2.5" />
      {/* znaczniki celownika */}
      <line x1="24" y1="1" x2="24" y2="9" stroke="#d4a843" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="24" y1="39" x2="24" y2="47" stroke="#d4a843" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="1" y1="24" x2="9" y2="24" stroke="#d4a843" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="39" y1="24" x2="47" y2="24" stroke="#d4a843" strokeWidth="2.5" strokeLinecap="round" />
      {/* piorun */}
      <path
        d="M27 13 L18 26 L23 26 L21 35 L30 22 L25 22 Z"
        fill="#e8c468"
        stroke="#e8c468"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LogoZNapisem() {
  return (
    <div className="flex items-center gap-3">
      <Logo size={34} />
      <div className="leading-tight">
        <div className="text-lg font-bold tracking-wide text-ink-100">VOLTRI</div>
        <div className="text-[10px] uppercase tracking-[0.2em] text-gold-500">
          Doradca terenowy
        </div>
      </div>
    </div>
  );
}
