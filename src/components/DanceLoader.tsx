const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/**
 * A small gold dancer that grooves while things load. Pure SVG + CSS (see .dl-* in globals.css),
 * no hooks, so it works in server Suspense fallbacks too. Respects prefers-reduced-motion.
 */
export function Dancer({ size = 96, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 120"
      width={size}
      height={size * 1.2}
      className={cx("dl overflow-visible", !className?.includes("text-") && "text-gold", className)}
      aria-hidden
    >
      <defs>
        <radialGradient id="dl-spot" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.45" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse className="dl-spot" cx="50" cy="112" rx="34" ry="6" fill="url(#dl-spot)" />
      <g className="dl-spark" fill="currentColor" opacity="0.85">
        <path className="dl-s1" d="M14 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
        <path className="dl-s2" d="M86 22l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" />
        <path className="dl-s3" d="M84 70l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" />
      </g>
      <g className="dl-body" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <g className="dl-hips">
          {/* legs */}
          <g className="dl-legL">
            <path d="M50 70 L42 89" />
            <g className="dl-shinL"><path d="M42 89 L40 108" /></g>
          </g>
          <g className="dl-legR">
            <path d="M50 70 L58 89" />
            <g className="dl-shinR"><path d="M58 89 L62 108" /></g>
          </g>
          {/* skirt flare */}
          <path className="dl-skirt" d="M50 64 L36 84 Q50 89 64 84 Z" fill="currentColor" strokeWidth="2" />
          <g className="dl-torso">
            <path d="M50 70 L50 42" />
            <g className="dl-armL">
              <path d="M50 44 L36 52" />
              <g className="dl-foreL"><path d="M36 52 L26 42" /></g>
            </g>
            <g className="dl-armR">
              <path d="M50 44 L64 52" />
              <g className="dl-foreR"><path d="M64 52 L74 42" /></g>
            </g>
            <g className="dl-head">
              <circle cx="50" cy="29" r="8" fill="currentColor" stroke="none" />
              <circle cx="57" cy="23" r="3.5" fill="currentColor" stroke="none" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

/** Full loader: dancer plus a short line. `screen` fills the viewport, otherwise it sits in the page. */
export function DanceLoader({ label, screen, size, className }: { label?: string; screen?: boolean; size?: number; className?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cx("flex flex-col items-center justify-center gap-3 py-10 text-center", screen && "min-h-[100svh] py-0", className)}
    >
      <Dancer size={size ?? (screen ? 110 : 84)} />
      <p className="dl-label text-sm font-semibold tracking-wide text-soft">{label ?? "Warming up…"}</p>
      <span className="sr-only">Loading</span>
    </div>
  );
}

/** Tiny dancer for buttons and inline spots. */
export function MiniDancer({ className }: { className?: string }) {
  return <Dancer size={20} className={cx("inline-block align-middle", className)} />;
}
