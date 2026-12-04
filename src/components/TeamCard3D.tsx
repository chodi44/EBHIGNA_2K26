import { useEffect, useRef, useState } from "react";
import type { PersonProfile } from "../data/ebhignaData";

interface TeamCard3DProps {
  person: PersonProfile;
  badgeText?: string;
  roleOverride?: string;
  teamAssignment?: string;
  featuredWide?: boolean;
  compactPreview?: boolean;
  maxTiltDeg?: number;
  showCallButton?: boolean;
  staggerIndex?: number;
}

export function TeamCard3D({
  person,
  badgeText,
  roleOverride,
  teamAssignment,
  featuredWide = false,
  compactPreview = false,
  maxTiltDeg = 5,
  showCallButton = false,
  staggerIndex = 0,
}: TeamCard3DProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef(0);
  const [canTilt, setCanTilt] = useState(false);
  const [revealed, setRevealed] = useState(true);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      setCanTilt(finePointer.matches && !reduced.matches);
    };
    sync();

    let obs: IntersectionObserver | null = null;
    const node = wrapRef.current;
    if (node && !reduced.matches && typeof IntersectionObserver !== "undefined") {
      const rect = node.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.98) {
        setRevealed(false);
        obs = new IntersectionObserver(
          (entries) => {
            if (entries[0]?.isIntersecting) {
              setRevealed(true);
              obs?.disconnect();
            }
          },
          { threshold: 0.08 }
        );
        obs.observe(node);
      }
    }

    finePointer.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    return () => {
      finePointer.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
      obs?.disconnect();
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!canTilt || !cardRef.current) return;
    const el = cardRef.current;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    const rx = Math.max(-maxTiltDeg, Math.min(maxTiltDeg, -ny * maxTiltDeg)).toFixed(2);
    const ry = Math.max(-maxTiltDeg, Math.min(maxTiltDeg, nx * maxTiltDeg)).toFixed(2);

    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      el.style.setProperty("--rx", `${rx}deg`);
      el.style.setProperty("--ry", `${ry}deg`);
    });
  };

  const resetTilt = () => {
    if (!cardRef.current) return;
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    cardRef.current.style.setProperty("--rx", "0deg");
    cardRef.current.style.setProperty("--ry", "0deg");
  };

  const photoFrame = (
    <div
      className={`team-layer-photo relative overflow-hidden rounded-sm border border-[#27272A] bg-[#05070D] ${
        featuredWide ? "aspect-[4/5] w-full md:w-[220px] shrink-0" : "aspect-[4/5] w-full"
      }`}
    >
      {person.image ? (
        <img
          src={person.image}
          alt={`${person.name} — ${person.role}`}
          loading="eager"
          className="h-full w-full object-cover"
          style={{ objectPosition: person.imagePosition || "50% 16%" }}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#080B14] font-display text-3xl font-bold tracking-tight text-[#F5F5F5]">
          {person.initials}
        </div>
      )}
    </div>
  );

  const infoPanel = compactPreview ? (
    <div className="team-layer-panel flex flex-1 flex-col justify-between rounded-b-[4px] border-t border-[#27272A]/80 bg-[#0B0E17] px-2.5 py-2.5 sm:px-3.5 sm:py-3">
      <h3 className="break-words font-display text-[13px] font-bold leading-snug text-[#F5F5F5] min-h-[2.4rem] sm:text-[15px] sm:min-h-[2.65rem]">
        {person.name}
      </h3>
      <p className="mt-1 font-sans text-[11px] text-[#A1A1AA] sm:mt-1.5 sm:text-xs">{roleOverride || person.role}</p>
    </div>
  ) : (
    <div className="team-layer-panel flex flex-1 flex-col justify-between rounded-sm border border-[#27272A]/80 bg-[#0B0E17] p-4">
      <div>
        {(badgeText || teamAssignment) && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {badgeText && (
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#2563FF]">
                {badgeText}
              </span>
            )}
            {teamAssignment && (
              <span className="border border-[#27272A] bg-[#05070D] px-2 py-0.5 font-mono text-[10px] tracking-[0.06em] text-[#A1A1AA]">
                {teamAssignment}
              </span>
            )}
          </div>
        )}

        <h3
          className={`mt-2 break-words font-display font-bold leading-snug text-[#F5F5F5] ${
            featuredWide ? "text-2xl sm:text-3xl" : "text-lg"
          }`}
        >
          {person.name}
        </h3>

        <p className="mt-1 break-words text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
          {roleOverride || person.role}
        </p>

        {person.department && (
          <p className="mt-1 font-mono text-[11px] tracking-[0.04em] text-[#71717A]">
            {person.department}
          </p>
        )}
      </div>

      {showCallButton && person.phone && (
        <a
          href={`tel:${person.phone}`}
          className="mt-4 inline-flex w-fit items-center gap-2 border border-[#2563FF] bg-[#2563FF]/15 px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.1em] text-[#F5F5F5] transition-colors hover:bg-[#2563FF] hover:text-white focus-visible:bg-[#2563FF] focus-visible:text-white active:scale-[0.98]"
        >
          CALL {person.phone}
        </a>
      )}
    </div>
  );

  const staggerDelay = `${Math.min(staggerIndex, 7) * 45}ms`;

  return (
    <div
      ref={wrapRef}
      className={`team-card-perspective team-card-stagger ${revealed ? "is-visible" : ""} h-full`}
      style={{ transitionDelay: staggerDelay }}
    >
      <article
        ref={cardRef}
        tabIndex={0}
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        onBlur={resetTilt}
        className={`team-card-3d h-full overflow-hidden rounded-md border border-[#27272A] bg-[#111111] active:border-[#2563FF] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#2563FF] ${
          compactPreview
            ? "flex flex-col border-t-2 border-t-[#2563FF]"
            : featuredWide
              ? "p-3 flex flex-col gap-4 md:flex-row md:items-stretch"
              : "p-3 flex flex-col gap-3"
        }`}
      >
        {compactPreview ? (
          <div className="team-layer-photo relative aspect-[4/5] w-full overflow-hidden bg-[#05070D]">
            {person.image ? (
              <img
                src={person.image}
                alt={`${person.name} — ${roleOverride || person.role}`}
                loading="eager"
                className="h-full w-full object-cover"
                style={{ objectPosition: person.imagePosition || "50% 10%" }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#080B14] font-display text-3xl font-bold tracking-tight text-[#F5F5F5]">
                {person.initials}
              </div>
            )}
          </div>
        ) : (
          photoFrame
        )}
        {infoPanel}
      </article>
    </div>
  );
}
