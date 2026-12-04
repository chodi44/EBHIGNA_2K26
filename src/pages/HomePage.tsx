import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  EVENTS,
  SITE_METADATA,
  STUDENT_COORDINATORS,
} from "../data/ebhignaData";
import { AsciiFaceCanvas, type HeroAboutScrollState } from "../components/AsciiFaceCanvas";
import { CountdownStrip } from "../components/CountdownStrip";
import { EventBentoCard } from "../components/EventBentoCard";
import { GalleryMarquee } from "../components/GalleryMarquee";
import { TeamDirectorySection } from "../components/TeamDirectorySection";

const ABOUT_STATEMENT =
  "EBHIGNA is where artificial intelligence stops being a subject and becomes the interface. Presented by PATHUB as part of STRIDES 2K27, by the Department of CSE (Artificial Intelligence) with the Metaverse Club. Four events.";

const ABOUT_LINES = [
  "EBHIGNA is where artificial intelligence",
  "stops being a subject and becomes the interface.",
  "Presented by PATHUB as part of STRIDES 2K27,",
  "by the Department of CSE (Artificial Intelligence)",
  "with the Metaverse Club. Four events.",
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const span = edge1 - edge0;
  if (Math.abs(span) < 0.0001) return x >= edge1 ? 1 : 0;
  const t = Math.min(1, Math.max(0, (x - edge0) / span));
  return t * t * (3 - 2 * t);
}

export function HomePage() {
  const [posterOpen, setPosterOpen] = useState(false);
  const [heroToAbout, setHeroToAbout] = useState(0);
  const [aboutExit, setAboutExit] = useState(0);
  const [postAboutFade, setPostAboutFade] = useState(1);
  const [lineProgress, setLineProgress] = useState(1);
  const [eventsEnter, setEventsEnter] = useState(1);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const [marqueeOffset, setMarqueeOffset] = useState(() =>
    typeof window === "undefined" ? 0 : -window.scrollY * 0.35
  );
  const scrollStateRef = useRef<HeroAboutScrollState>({
    heroToAbout: 0,
    aboutExit: 0,
    postAboutFade: 1,
  });
  const aboutSectionRef = useRef<HTMLElement | null>(null);
  const eventsSectionRef = useRef<HTMLElement | null>(null);
  const stableViewportRef = useRef({ w: 0, h: 0 });
  const lastSyncRef = useRef({ y: -1, w: 0, h: 0 });

  useLayoutEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    // Unified coordinated scroll-progress source for continuous Hero -> About -> Events 3D scene
    const syncScrollDriven = (force = false) => {
      const y = window.scrollY;
      const vw = window.innerWidth;
      const rawVh = Math.max(1, window.innerHeight);

      // Keep height stable across mobile browser address-bar expand/collapse; update on width/orientation change
      if (
        stableViewportRef.current.w !== vw ||
        Math.abs(stableViewportRef.current.h - rawVh) >= 150 ||
        stableViewportRef.current.h === 0
      ) {
        stableViewportRef.current = { w: vw, h: rawVh };
      }
      const vh = stableViewportRef.current.h;

      if (
        !force &&
        lastSyncRef.current.y === y &&
        lastSyncRef.current.w === vw &&
        lastSyncRef.current.h === vh
      ) {
        return;
      }
      lastSyncRef.current = { y, w: vw, h: vh };

      const mobile = vw < 768;
      setIsMobileViewport(mobile);

      if (mq.matches) {
        scrollStateRef.current.heroToAbout = 0;
        scrollStateRef.current.aboutExit = 0;
        scrollStateRef.current.postAboutFade = 1;
        setHeroToAbout(0);
        setAboutExit(0);
        setPostAboutFade(1);
        setLineProgress(1);
        setEventsEnter(1);
        setMarqueeOffset(0);
        return;
      }

      const hp = smoothstep(0, Math.max(220, vh * (mobile ? 0.85 : 0.92)), y);
      let aExit = 0;
      let endFade = 1;
      let aLines = 1;
      let evEnter = 1;

      if (aboutSectionRef.current) {
        const rect = aboutSectionRef.current.getBoundingClientRect();
        // Line-by-line upward reveal across Hero -> About entry, reversible on scroll up
        const entryStart = mobile ? vh * 0.96 : vh * 0.92;
        const entryEnd = mobile ? vh * 0.42 : vh * 0.24;
        aLines = smoothstep(entryStart, entryEnd, rect.top);
        // Subtle parallax exit progress as About scrolls up toward Events
        aExit = smoothstep(vh * 0.98, vh * 0.16, rect.bottom);
        // Smooth gradual fade of 3D head & orbital ring as About leaves into Events
        if (rect.bottom < vh * 0.88) {
          endFade = smoothstep(vh * 0.16, vh * 0.88, rect.bottom);
        }
      }

      if (eventsSectionRef.current) {
        const evRect = eventsSectionRef.current.getBoundingClientRect();
        evEnter = smoothstep(vh * 0.98, mobile ? vh * 0.64 : vh * 0.52, evRect.top);
      }

      scrollStateRef.current.heroToAbout = hp;
      scrollStateRef.current.aboutExit = aExit;
      scrollStateRef.current.postAboutFade = endFade;
      setHeroToAbout(hp);
      setAboutExit(aExit);
      setPostAboutFade(endFade);
      setLineProgress(aLines);
      setEventsEnter(evEnter);
      setMarqueeOffset(-y * 0.35);
    };
    syncScrollDriven(true);

    // Reveal Observer for cards/headings below Events
    const revealEls = Array.from(
      document.querySelectorAll<HTMLElement>(".reveal-target, .team-heading-reveal")
    );
    const vh = Math.max(1, window.innerHeight);
    revealEls.forEach((el) => {
      if (el.getBoundingClientRect().top <= vh * 1.05) {
        el.classList.add("is-visible");
      }
    });

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    revealEls.forEach((el) => {
      if (!el.classList.contains("is-visible")) {
        revealObserver.observe(el);
      }
    });

    const onMqChange = () => syncScrollDriven(true);
    const onViewportChange = () => syncScrollDriven(true);
    const onScrollEvent = () => syncScrollDriven(false);
    mq.addEventListener("change", onMqChange);

    if (mq.matches) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return () => {
        mq.removeEventListener("change", onMqChange);
        revealObserver.disconnect();
      };
    }

    let rafId = 0;
    const tick = () => {
      syncScrollDriven(false);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    window.addEventListener("scroll", onScrollEvent, { passive: true });
    window.addEventListener("resize", onViewportChange, { passive: true });
    window.addEventListener("orientationchange", onViewportChange, { passive: true });

    return () => {
      mq.removeEventListener("change", onMqChange);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollEvent);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("orientationchange", onViewportChange);
      revealObserver.disconnect();
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* CONTINUOUS HOME -> ABOUT MIDNIGHT-BLUE STAGE WITH LARGE 3D AI BACKGROUND */}
      <div
        className="relative overflow-x-clip"
        style={{
          background:
            "linear-gradient(162deg, #101A30 0%, #172B48 44%, #193154 70%, #101A30 90%, #0C1528 100%)",
        }}
      >
        {/* Subtle restrained #24466B background highlight and continuous 3D AI face */}
        <div
          className="pointer-events-none sticky top-0 z-0 h-[100svh] w-full -mb-[100svh]"
          aria-hidden="true"
        >
          <div
            className="pointer-events-none h-full w-full will-change-transform"
            style={{
              transform: reducedMotion
                ? "none"
                : `translate3d(0, -${Math.round(
                    (heroToAbout * (isMobileViewport ? 12 : 14) +
                      aboutExit * (isMobileViewport ? 16 : 20)) *
                      10
                  ) / 10}px, 0)`,
            }}
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-45"
              style={{
                background:
                  "radial-gradient(ellipse 65% 55% at 72% 28%, rgba(36, 70, 107, 0.55) 0%, rgba(16, 26, 48, 0) 72%)",
              }}
            />
            <AsciiFaceCanvas
              scrollStateRef={scrollStateRef}
              haloProgress={heroToAbout}
              fadeProgress={postAboutFade}
            />
          </div>
        </div>

        {/* HERO (Compact centered foreground over large 3D background face) */}
        <section
          id="hero"
          className="relative z-10 flex flex-col items-center justify-start px-4 pb-6 pt-[clamp(212px,28svh,256px)] max-[520px]:pt-[clamp(210px,28svh,248px)] landscape:max-md:pt-20 text-center sm:px-6 md:min-h-[100svh] md:justify-center md:px-10 md:pb-12 md:pt-20"
        >
          {/* Mobile lower contrast gradient so text sits cleanly over quieter lower area */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[66%] md:hidden"
            style={{
              background:
                "linear-gradient(to top, rgba(16, 26, 48, 0.92) 38%, rgba(16, 26, 48, 0.55) 70%, rgba(16, 26, 48, 0) 100%)",
            }}
            aria-hidden="true"
          />

          {/* Desktop soft localized navy gradient behind title, tagline, date & countdown without dulling forehead/eye/headset */}
          <div
            className="pointer-events-none absolute left-1/2 top-[53%] hidden h-[520px] w-[min(92vw,740px)] -translate-x-1/2 -translate-y-1/2 rounded-full md:block"
            style={{
              background:
                "radial-gradient(ellipse at 50% 56%, rgba(16, 26, 48, 0.90) 0%, rgba(16, 26, 48, 0.68) 46%, rgba(16, 26, 48, 0) 78%)",
            }}
            aria-hidden="true"
          />

          <div
            className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center"
            style={{
              opacity: reducedMotion ? 1 : Math.max(0.08, 1 - heroToAbout * 1.15),
            }}
          >
            <p className="relative z-20 inline-block rounded-[8px] border border-[#3B82F6]/45 bg-[#0C172B]/95 px-3 py-1.5 font-mono text-[14px] font-semibold uppercase leading-none tracking-[0.14em] text-[#C5DCFF] opacity-100 backdrop-blur-sm shadow-[0_4px_18px_rgba(8,14,28,0.55)] md:px-4 md:py-2 md:text-[16px] md:tracking-[0.2em]">
              PATHUB PRESENTS
            </p>

            <p
              className="mt-[18px] font-display text-[clamp(14px,1.9vw,22px)] font-semibold uppercase tracking-[0.32em] text-[#E2E8F0]"
              style={{ textShadow: "0 2px 14px rgba(10, 18, 36, 0.85)" }}
            >
              STRIDES 2K27
            </p>

            <h1
              className="mt-2 font-display text-[clamp(48px,10.2vw,148px)] font-bold uppercase leading-[0.9] tracking-[-0.025em] text-[#F8FAFC]"
              style={{
                textShadow: "0 2px 18px rgba(16, 26, 48, 0.65)",
              }}
            >
              EBHIGNA
            </h1>

            <p className="mt-3 max-w-xl font-sans text-[clamp(14px,1.6vw,20px)] font-normal tracking-[0.01em] text-[#E2E8F0] sm:mt-4">
              Exploring the Technology Frontiers
            </p>

            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#F8FAFC]/85 sm:mt-4">
              08–09 JANUARY 2027
            </p>

            <p className="mt-1.5 max-w-md font-sans text-[12px] leading-snug text-[#CBD5E1] sm:max-w-xl sm:text-xs sm:leading-relaxed">
              <span>Department of CSE (Artificial Intelligence)</span>
              <span className="hidden md:inline"> · </span>
              <span className="block md:inline">Pragati University</span>
            </p>

            <div className="mt-5 flex w-full max-w-[290px] flex-col items-stretch justify-center gap-3 sm:mt-6 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:gap-4">
              <button
                type="button"
                onClick={() => scrollToSection("#events")}
                className="min-h-[44px] rounded-none bg-[#2563FF] px-7 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#1D4ED8] focus-visible:bg-[#1D4ED8] cursor-pointer"
              >
                Explore Events ↗
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("#gallery")}
                className="min-h-[44px] rounded-none border border-[#E2E8F0]/80 bg-[#101A30] px-7 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F8FAFC] transition-colors hover:border-[#3B82F6] hover:bg-[#172B48] focus-visible:border-[#3B82F6] cursor-pointer"
              >
                View Gallery
              </button>
            </div>

            <CountdownStrip />
          </div>

          {/* Bottom center SCROLL ↓ indicator */}
          <div
            className="pointer-events-none relative z-10 mt-5 transition-opacity duration-300 md:absolute md:bottom-4 md:left-1/2 md:mt-0 md:-translate-x-1/2"
            style={{ opacity: reducedMotion ? 1 : Math.max(0, 1 - heroToAbout * 2.2) }}
          >
            <span className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#E2E8F0] md:text-[10px] md:font-normal md:tracking-[0.16em] md:text-[#CBD5E1]/75">
              SCROLL ↓
            </span>
          </div>
        </section>

        {/* MARQUEE */}
        <div className="relative z-10 overflow-hidden border-y border-[#24466B]/45 bg-[#101A30]/40 py-5 backdrop-blur-[1px]">
          <div
            className="flex whitespace-nowrap font-display text-[clamp(36px,6.5vw,88px)] font-bold leading-none tracking-[-0.04em] will-change-transform"
            style={{ transform: `translate3d(${marqueeOffset % 900}px, 0, 0)` }}
          >
            <span className="marquee-outline pr-10">INTELLIGENCE BEYOND BOUNDARIES —</span>
            <span className="marquee-outline pr-10">INTELLIGENCE BEYOND BOUNDARIES —</span>
            <span className="marquee-outline pr-10">INTELLIGENCE BEYOND BOUNDARIES —</span>
          </div>
        </div>

        {/* ABOUT (Centered readable content block over continuous 3D AI face with line-by-line upward reveal) */}
        <section
          id="about"
          ref={aboutSectionRef}
          className="relative z-10 flex min-h-[84svh] items-center justify-center px-5 py-24 md:min-h-[90svh] md:px-10 md:py-32"
        >
          {/* Seamless bottom blend into Events without any sharp line or color jump */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#0C1528]"
            aria-hidden="true"
          />

          {/* Localized navy shading strictly behind centered About text while keeping upper-right AI face bright on mobile & desktop */}
          <div
            className="pointer-events-none absolute inset-0 md:hidden"
            style={{
              background:
                "linear-gradient(180deg, rgba(16, 26, 48, 0.10) 0%, rgba(16, 26, 48, 0.56) 38%, rgba(16, 26, 48, 0.78) 68%, rgba(12, 21, 40, 0.90) 100%)",
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-[min(96vw,580px)] w-[min(96vw,920px)] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background: isMobileViewport
                ? "radial-gradient(ellipse at 44% 58%, rgba(16, 26, 48, 0.76) 0%, rgba(16, 26, 48, 0.48) 50%, rgba(16, 26, 48, 0) 78%)"
                : "radial-gradient(ellipse at 50% 50%, rgba(16, 26, 48, 0.84) 0%, rgba(16, 26, 48, 0.58) 50%, rgba(16, 26, 48, 0) 78%)",
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center text-center">
            {(() => {
              const eyebrowP = reducedMotion ? 1 : smoothstep(0.0, 0.28, lineProgress);
              const shiftPx = isMobileViewport ? 6 : 14;
              return (
                <div
                  className="mb-6 flex flex-col items-center will-change-transform"
                  style={{
                    opacity: reducedMotion ? 1 : 0.14 + eyebrowP * 0.86,
                    transform: reducedMotion
                      ? "none"
                      : `translate3d(0, ${(1 - eyebrowP) * shiftPx}px, 0)`,
                  }}
                >
                  <div className="mb-4 h-px w-20 bg-[#3B82F6]" aria-hidden="true" />
                  <p
                    className="font-mono text-[11px] tracking-[0.08em] text-[#60A5FA]"
                    style={{ textShadow: "0 1px 10px rgba(10, 18, 36, 0.85)" }}
                  >
                    01 / NEURAL_ENGINE_ACTIVE
                  </p>
                </div>
              );
            })()}

            <p
              aria-label={ABOUT_STATEMENT}
              className="max-w-4xl font-display text-[clamp(20px,2.75vw,38px)] font-bold leading-[1.24] tracking-[-0.025em] text-[#F8FAFC]"
              style={{
                textShadow: "0 2px 16px rgba(10, 18, 36, 0.65)",
              }}
            >
              {ABOUT_LINES.map((line, idx) => {
                const start = 0.08 + idx * 0.11;
                const end = Math.min(0.98, start + 0.34);
                const p = reducedMotion ? 1 : smoothstep(start, end, lineProgress);
                const shiftPx = isMobileViewport ? 7 : 16;
                return (
                  <span
                    key={line}
                    className="block will-change-transform"
                    style={{
                      opacity: reducedMotion ? 1 : 0.08 + p * 0.92,
                      transform: reducedMotion
                        ? "none"
                        : `translate3d(0, ${(1 - p) * shiftPx}px, 0)`,
                    }}
                  >
                    {line}
                    {idx < ABOUT_LINES.length - 1 ? " " : ""}
                  </span>
                );
              })}
            </p>
          </div>
        </section>
      </div>

      {/* EVENTS BENTO GRID */}
      <section
        id="events"
        ref={eventsSectionRef}
        className="relative z-10 bg-gradient-to-b from-[#0C1528] via-[#070B16] to-[#05070D] px-5 py-20 md:px-10 md:py-28"
      >
        <div
          className="mx-auto max-w-7xl will-change-transform"
          style={{
            opacity: reducedMotion ? 1 : 0.14 + eventsEnter * 0.86,
            transform: reducedMotion
              ? "none"
              : `translate3d(0, ${(1 - eventsEnter) * (isMobileViewport ? 10 : 20)}px, 0)`,
          }}
        >
          <p className="font-mono text-[11px] tracking-[0.08em] text-[#2563FF]">
            02 / EVENTS
          </p>
          <h2 className="mt-2 font-display text-[clamp(32px,4.5vw,56px)] font-bold tracking-[-0.03em] text-[#F5F5F5]">
            Four events.
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-[1.4fr_1fr_1fr]">
            {EVENTS.map((event, idx) => {
              let spanClass = "";
              if (idx === 0) spanClass = "md:row-span-2";
              if (idx === 3) spanClass = "md:col-span-2";
              return (
                <EventBentoCard
                  key={event.id}
                  event={event}
                  className={spanClass}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* EXTENSION: TEAM (All coordinators aligned in 3D portrait cards + Full Team link) */}
      <TeamDirectorySection mode="home" />

      {/* EXTENSION: GALLERY & OFFICIAL POSTER */}
      <section
        id="gallery"
        className="relative z-10 border-t border-[#27272A] bg-[#05070D]/92 px-5 py-20 md:px-10 md:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] tracking-[0.08em] text-[#2563FF]">
                04 / GALLERY & POSTER
              </p>
              <h2 className="mt-2 font-display text-[clamp(32px,4.5vw,52px)] font-bold tracking-[-0.03em] text-[#F5F5F5]">
                Official visuals.
              </h2>
            </div>

            <Link
              to="/gallery"
              className="border border-[#2563FF]/70 bg-[#2563FF]/10 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F5F5F5] transition-colors hover:bg-[#2563FF] hover:text-white"
            >
              View Full Gallery ↗
            </Link>
          </div>

          <GalleryMarquee />

          {/* Separate View Official Poster card beneath moving gallery, preserving native aspect ratio */}
          <div className="mt-10 border-t border-[#27272A] pt-8">
            <button
              type="button"
              onClick={() => setPosterOpen(true)}
              aria-label="View Official Poster"
              className="group relative grid w-full grid-cols-1 items-center gap-5 rounded-md border border-[#27272A] bg-[#111111] p-4 text-left transition-colors hover:border-[#2563FF] focus-visible:border-[#2563FF] md:grid-cols-[420px_1fr] cursor-pointer"
            >
              <div className="aspect-[1600/853] w-full overflow-hidden rounded border border-[#27272A] bg-[#05070D]">
                <img
                  src={SITE_METADATA.posterAsset}
                  alt="EBHIGNA 2K27 Official Poster"
                  loading="lazy"
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="flex flex-col justify-center">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#2563FF]">
                  OFFICIAL SYMPOSIUM POSTER
                </span>
                <h3 className="mt-2 font-display text-2xl font-bold text-[#F5F5F5]">
                  View Official Poster
                </h3>
                <p className="mt-2 max-w-xl text-sm text-[#A1A1AA]">
                  Full-resolution EBHIGNA 2K27 · STRIDES 2K27 artwork featuring Pragati University event tracks, coordinators, and participation mode details.
                </p>
                <span className="mt-4 inline-flex w-fit items-center gap-2 border border-[#27272A] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F5F5F5] group-hover:border-[#2563FF] group-hover:text-[#2563FF]">
                  OPEN POSTER LIGHTBOX ↗
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* EXTENSION: CONTACT */}
      <section
        id="contact"
        className="relative z-10 border-t border-[#27272A] bg-[#05070D]/92 px-5 py-20 md:px-10 md:py-24"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 md:grid-cols-2">
          <div>
            <p className="reveal-target font-mono text-[11px] tracking-[0.08em] text-[#2563FF]">
              05 / CONTACT
            </p>
            <h2 className="reveal-target mt-2 font-display text-[clamp(32px,4.5vw,52px)] font-bold tracking-[-0.03em] text-[#F5F5F5]">
              Reach the organizers.
            </h2>
            <p className="mt-3 text-sm text-[#A1A1AA]">
              {SITE_METADATA.department} · {SITE_METADATA.university}
              <br />
              {SITE_METADATA.universityLocation}
            </p>
          </div>

          <div className="border-t border-[#27272A]">
            <div className="flex items-center justify-between border-b border-[#27272A] py-4">
              <span className="font-mono text-[11px] tracking-[0.08em] text-[#A1A1AA]">EMAIL</span>
              <a
                href={`mailto:${SITE_METADATA.officialEmail}`}
                className="font-mono text-xs text-[#F5F5F5] hover:text-[#2563FF]"
              >
                {SITE_METADATA.officialEmail}
              </a>
            </div>
            {STUDENT_COORDINATORS.map((stu) => (
              <div
                key={stu.id}
                className="flex items-center justify-between border-b border-[#27272A] py-4"
              >
                <span className="font-mono text-[11px] tracking-[0.08em] text-[#A1A1AA]">
                  {stu.name}
                </span>
                <a
                  href={`tel:${stu.phone}`}
                  className="font-mono text-xs text-[#2563FF] hover:underline"
                >
                  {stu.phone}
                </a>
              </div>
            ))}
            <div className="flex items-center justify-between border-b border-[#27272A] py-4">
              <span className="font-mono text-[11px] tracking-[0.08em] text-[#A1A1AA]">
                INSTAGRAM
              </span>
              <a
                href={SITE_METADATA.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-[#F5F5F5] hover:text-[#2563FF]"
              >
                {SITE_METADATA.instagramHandle} ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {posterOpen && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Official EBHIGNA 2K27 Poster"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPosterOpen(false);
          }}
        >
          <div className="w-full max-w-4xl border border-[#27272A] bg-[#111111] p-4">
            <div className="mb-3 flex items-center justify-between border-b border-[#27272A] pb-3">
              <span className="font-mono text-[11px] tracking-[0.08em] text-[#F5F5F5]">
                EBHIGNA 2K27 · OFFICIAL POSTER
              </span>
              <button
                type="button"
                onClick={() => setPosterOpen(false)}
                className="border border-[#27272A] px-3 py-1 font-mono text-[11px] tracking-[0.08em] text-[#F5F5F5] hover:border-[#2563FF] cursor-pointer"
              >
                CLOSE
              </button>
            </div>
            <img
              src={SITE_METADATA.posterAsset}
              alt="EBHIGNA 2K27 Official Poster"
              className="mx-auto max-h-[75vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
