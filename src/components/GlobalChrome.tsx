interface GlobalChromeProps {
  scrollPercent: number;
}

export function GlobalChrome({ scrollPercent }: GlobalChromeProps) {
  const formatted = String(Math.min(100, Math.max(0, Math.round(scrollPercent * 100)))).padStart(
    3,
    "0"
  );

  return (
    <>
      {/* Minimal 2.5% film grain overlay (no gradients or glow clutter) */}
      <div
        className="film-grain pointer-events-none fixed inset-[-10%] z-[2]"
        aria-hidden="true"
      />

      {/* Thin blue scroll progress bar at top */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-[110] h-[2px] bg-transparent" aria-hidden="true">
        <div
          className="h-full bg-[#2563FF]"
          style={{ width: `${Math.min(100, Math.max(0, scrollPercent * 100))}%` }}
        />
      </div>

      {/* Vertical mono 000% scroll percentage at right edge */}
      <div
        className="pointer-events-none fixed right-3 top-1/2 z-[60] hidden -translate-y-1/2 md:block"
        style={{ writingMode: "vertical-rl" }}
        aria-hidden="true"
      >
        <span className="font-mono text-[11px] tracking-[0.08em] text-[#A1A1AA]">
          {formatted}%
        </span>
      </div>
    </>
  );
}
