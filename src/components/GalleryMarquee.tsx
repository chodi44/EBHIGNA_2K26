import { useEffect, useRef, useState } from "react";
import { PAST_GALLERY_PHOTOS, type PastGalleryPhoto } from "../data/ebhignaData";

export function GalleryMarquee() {
  const photos = PAST_GALLERY_PHOTOS;
  const splitIdx = Math.ceil(photos.length / 2);
  const rowOne = photos.slice(0, splitIdx);
  const rowTwo = photos.slice(splitIdx);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const [inView, setInView] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Pause CSS animations while gallery is offscreen + obey prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onMq);

    const el = containerRef.current;
    let obs: IntersectionObserver | null = null;
    if (el) {
      obs = new IntersectionObserver(
        (entries) => {
          setInView(entries[0]?.isIntersecting ?? false);
        },
        { threshold: 0.05 }
      );
      obs.observe(el);
    }

    return () => {
      mq.removeEventListener("change", onMq);
      obs?.disconnect();
    };
  }, []);

  // Accessible keyboard handling for photo lightbox (Escape, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveIndex(null);
        requestAnimationFrame(() => lastTriggerRef.current?.focus());
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % photos.length));
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, photos.length]);

  const closeLightbox = () => {
    setActiveIndex(null);
    requestAnimationFrame(() => lastTriggerRef.current?.focus());
  };

  const trackPaused = userPaused || !inView || reducedMotion || activeIndex !== null;

  const renderRow = (
    items: PastGalleryPhoto[],
    rowKey: string,
    direction: "ltr" | "rtl",
    durationSec: number,
    offsetDelaySec: number
  ) => (
    <div
      className="gallery-marquee-stage relative overflow-x-auto no-scrollbar touch-pan-x"
      role="region"
      aria-label={`Past-edition gallery preview ${rowKey}`}
    >
      <div
        data-direction={direction}
        className={`gallery-marquee-track ${
          direction === "ltr" ? "gallery-marquee-track-ltr" : "gallery-marquee-track-rtl"
        } ${trackPaused ? "is-paused" : ""}`}
        style={
          {
            "--marquee-duration": `${durationSec}s`,
            animationDelay: `${offsetDelaySec}s`,
          } as React.CSSProperties
        }
      >
        {/* Primary accessible items preserving natural 3:2 photo proportions */}
        <div className="flex shrink-0 gap-3 pr-3 sm:gap-4 sm:pr-4">
          {items.map((item) => {
            const globalIndex = photos.findIndex((p) => p.id === item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  lastTriggerRef.current = e.currentTarget;
                  setActiveIndex(globalIndex);
                }}
                aria-label={`Open past-edition photo: ${item.title}`}
                className="group relative h-36 aspect-[3/2] shrink-0 overflow-hidden rounded-md border border-[#27272A] bg-[#111111] text-left transition-colors hover:border-[#2563FF] focus-visible:border-[#2563FF] sm:h-48 md:h-52 cursor-pointer"
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="eager"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  style={{ objectPosition: item.objectPosition }}
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#05070D]/90 via-[#05070D]/45 to-transparent px-3 pt-6 pb-2"
                  aria-hidden="true"
                >
                  <p className="truncate font-mono text-[10px] tracking-[0.06em] text-[#F5F5F5]">
                    {item.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Duplicated seamless loop items — hidden from screen readers and keyboard Tab navigation */}
        <div
          className="gallery-duplicate-group flex shrink-0 gap-3 pr-3 sm:gap-4 sm:pr-4"
          aria-hidden="true"
        >
          {items.map((item) => (
            <div
              key={`${item.id}-dup`}
              className="relative h-36 aspect-[3/2] shrink-0 overflow-hidden rounded-md border border-[#27272A] bg-[#111111] sm:h-48 md:h-52"
            >
              <img
                src={item.src}
                alt=""
                loading="eager"
                className="h-full w-full object-cover"
                style={{ objectPosition: item.objectPosition }}
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#05070D]/90 via-[#05070D]/45 to-transparent px-3 pt-6 pb-2">
                <p className="truncate font-mono text-[10px] tracking-[0.06em] text-[#F5F5F5]">
                  {item.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <div ref={containerRef} className="mt-8">
      {/* Stationary gallery toolbar with Pause / Play control */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11px] tracking-[0.08em] text-[#A1A1AA]">
          PAST-EDITION MEMORIES ({photos.length} ARCHIVAL STRIDES PHOTOS · NOT 2027) · SWIPE OR CLICK
        </p>
        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-pressed={userPaused}
          aria-label={userPaused ? "Play gallery auto-scroll" : "Pause gallery auto-scroll"}
          className="border border-[#27272A] bg-[#111111] px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F5F5F5] transition-colors hover:border-[#2563FF] hover:text-[#2563FF] cursor-pointer"
        >
          {reducedMotion ? "MOTION REDUCED" : userPaused ? "▶ PLAY GALLERY" : "❚❚ PAUSE GALLERY"}
        </button>
      </div>

      {/* Two staggered opposite-direction continuous marquee rows with dark edge fades */}
      <div className="relative space-y-3 sm:space-y-4">
        <div
          className="pointer-events-none absolute top-0 bottom-0 left-0 z-10 w-8 bg-gradient-to-r from-[#05070D] via-[#05070D]/70 to-transparent sm:w-20"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-0 bottom-0 right-0 z-10 w-8 bg-gradient-to-l from-[#05070D] via-[#05070D]/70 to-transparent sm:w-20"
          aria-hidden="true"
        />

        {/* TOP ROW: continuous Left -> Right */}
        {renderRow(rowOne, "Row 1 (Left to Right)", "ltr", 54, 0)}
        {/* BOTTOM ROW: continuous Right -> Left */}
        {renderRow(rowTwo, "Row 2 (Right to Left)", "rtl", 58, -18)}
      </div>

      {/* Accessible Photo Lightbox with Close, Previous, Next & Escape */}
      {activePhoto && activeIndex !== null && (
        <div
          className="fixed inset-0 z-[155] flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Gallery photo lightbox"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeLightbox();
          }}
        >
          <div className="w-full max-w-4xl border border-[#27272A] bg-[#111111] p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#27272A] pb-3">
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-bold text-[#F5F5F5]">
                  {activePhoto.title}
                </p>
                <p className="truncate font-mono text-[11px] tracking-[0.06em] text-[#A1A1AA]">
                  {activePhoto.editionLabel} · {activeIndex + 1} / {photos.length}
                </p>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close photo lightbox"
                className="shrink-0 border border-[#27272A] px-3 py-1.5 font-mono text-[11px] tracking-[0.08em] text-[#F5F5F5] hover:border-[#2563FF] cursor-pointer"
              >
                CLOSE
              </button>
            </div>

            <div className="flex max-h-[68vh] items-center justify-center overflow-hidden bg-[#05070D]">
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="max-h-[68vh] w-auto object-contain"
              />
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#27272A] pt-3">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) =>
                    prev === null ? 0 : (prev - 1 + photos.length) % photos.length
                  )
                }
                aria-label="Previous photo"
                className="border border-[#27272A] px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F5F5F5] hover:border-[#2563FF] cursor-pointer"
              >
                ← PREV
              </button>
              <span className="font-mono text-[11px] text-[#A1A1AA]">
                USE ← / → OR ESC
              </span>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % photos.length))
                }
                aria-label="Next photo"
                className="border border-[#27272A] px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F5F5F5] hover:border-[#2563FF] cursor-pointer"
              >
                NEXT →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
