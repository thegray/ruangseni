// Ruang20 logo, redrawn as SVG from the supplied artwork so it stays sharp and works on both themes.
export const LOGO_ORANGE = "#ef6c42";

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 816 556" aria-hidden className={className}>
      <path d="M0 544V444A439 439 0 0 1 438 5H452V323H413A166 166 0 0 0 247 489V544Z" fill={LOGO_ORANGE} />
      <circle cx="652" cy="145" r="135" fill="#f6a498" />
      <path d="M452 316H623A184 184 0 0 1 807 500V544H452Z" fill="#f4b860" />
    </svg>
  );
}

/** Mark + wordmark. Inline for the nav and footer; stacked for the hero. Size it with font-size. */
export function Logo({ stacked = false, className = "" }: { stacked?: boolean; className?: string }) {
  const word = (
    <span className="font-(family-name:--font-ubuntu) font-bold tracking-[0.04em] uppercase">
      Ruang<span style={{ color: LOGO_ORANGE }}>20</span>
    </span>
  );
  if (!stacked)
    return (
      <span className={`inline-flex items-center gap-[0.4em] leading-none ${className}`}>
        <LogoMark className="h-[1.15em] w-auto" />
        {word}
      </span>
    );
  return (
    <span className={`inline-flex flex-col items-center leading-none ${className}`}>
      <LogoMark className="h-[1.6em] w-auto" />
      <span className="mt-[0.25em]">{word}</span>
    </span>
  );
}
