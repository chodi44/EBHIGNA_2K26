import { useEffect, useRef, useState } from "react";

const BOOT_LINES = [
  "INITIALIZING EBHIGNA...",
  "LOADING NEURAL NETWORK...",
  "ESTABLISHING CONNECTION...",
  "SYSTEM READY.",
];

interface BootOverlayProps {
  onComplete: () => void;
}

export function BootOverlay({ onComplete }: BootOverlayProps) {
  const [visibleLines, setVisibleLines] = useState(1);
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);
  const [done, setDone] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setDone(true);
      onCompleteRef.current();
      return;
    }

    const timers: number[] = [];
    // Four lines revealed 0.55s apart
    for (let i = 1; i < BOOT_LINES.length; i++) {
      timers.push(window.setTimeout(() => setVisibleLines(i + 1), i * 550));
    }

    // 2px blue progress bar fills over 2.2s
    const start = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const p = Math.min(100, ((now - start) / 2200) * 100);
      setProgress(p);
      if (p < 100) rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    // Auto-close at 2.5s
    timers.push(
      window.setTimeout(() => {
        setFading(true);
        timers.push(
          window.setTimeout(() => {
            setDone(true);
            onCompleteRef.current();
          }, 380)
        );
      }, 2500)
    );

    return () => {
      window.cancelAnimationFrame(rafId);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const handleSkip = () => {
    setFading(true);
    window.setTimeout(() => {
      setDone(true);
      onCompleteRef.current();
    }, 220);
  };

  if (done) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Boot sequence"
      className={`fixed inset-0 z-[160] flex flex-col justify-center bg-[#080808] px-6 md:px-16 transition-opacity duration-350 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="mx-auto w-full max-w-xl">
        <div className="space-y-2.5 font-mono text-[11px] tracking-[0.08em] text-[#F5F5F5]">
          {BOOT_LINES.slice(0, visibleLines).map((line, idx) => (
            <p
              key={line}
              className={idx === 3 ? "text-[#2563FF]" : "text-[#F5F5F5]"}
            >
              {line}
            </p>
          ))}
        </div>

        <div className="mt-6 h-[2px] w-full bg-[#27272A]">
          <div
            className="h-full bg-[#2563FF]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="fixed right-6 bottom-6 border border-[#27272A] bg-[#111111] px-4 py-2 font-mono text-[11px] tracking-[0.08em] text-[#F5F5F5] hover:border-[#2563FF] hover:text-[#2563FF] cursor-pointer"
      >
        SKIP ›
      </button>
    </div>
  );
}
