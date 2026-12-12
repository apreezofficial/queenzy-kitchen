/** Crown mark from the Queenzy's Kitchen logo, drawn as SVG so it stays sharp at any size. */
export function Crown({ className = "", size = 24 }: { className?: string; size?: number }) {
  return (
    <svg viewBox="0 0 64 48" width={size} height={size * 0.75} className={className} aria-hidden="true">
      <defs>
        <linearGradient id="crown-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fcec87" />
          <stop offset=".55" stopColor="#f5c518" />
          <stop offset="1" stopColor="#b8860b" />
        </linearGradient>
      </defs>
      <path d="M6 38 10 15l12 12L32 9l10 18 12-12 4 23z" fill="url(#crown-g)" stroke="#8a6508" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="6" y="38" width="52" height="7" rx="3" fill="url(#crown-g)" stroke="#8a6508" strokeWidth="1.5" />
      <circle cx="10" cy="12" r="3.4" fill="#fcec87" stroke="#8a6508" strokeWidth="1.2" />
      <circle cx="32" cy="6" r="3.4" fill="#fcec87" stroke="#8a6508" strokeWidth="1.2" />
      <circle cx="54" cy="12" r="3.4" fill="#fcec87" stroke="#8a6508" strokeWidth="1.2" />
    </svg>
  );
}

/** Wordmark: crown in an emerald tile, "Queenzy's" in script-style serif italic, KITCHEN tracked underneath. `dark` = for use on light backgrounds. */
export default function Logo({ dark = false, size = 40 }: { dark?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex items-center justify-center rounded-xl border-2 border-gold-deep/70 bg-forest-deep shadow-[0_2px_0_rgba(0,0,0,.25)]" style={{ width: size, height: size }}>
        <Crown size={size * 0.62} />
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[1.35rem] font-semibold italic tracking-tight ${dark ? "text-forest" : "gold-text"}`}>Queenzy&apos;s</span>
        <span className={`mt-1 text-[0.6rem] font-bold uppercase tracking-[0.42em] ${dark ? "text-ink/70" : "text-silver"}`}>Kitchen</span>
      </span>
    </span>
  );
}
