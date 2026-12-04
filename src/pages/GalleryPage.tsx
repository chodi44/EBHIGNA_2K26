import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PAST_GALLERY_PHOTOS, type PastGalleryPhoto } from "../data/ebhignaData";

interface GalleryCard3DProps {
  photo: PastGalleryPhoto;
  index: number;
  onOpen: (index: number, trigger: HTMLButtonElement) => void;
}

function GalleryCard3D({ photo, index, onOpen }: GalleryCard3DProps) {
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const rafRef = useRef(0);
  const [canTilt, setCanTilt] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => setCanTilt(finePointer.matches && !reduced.matches);
    sync();

    finePointer.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    return () => {
      finePointer.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!canTilt || !cardRef.current) return;
    const el = cardRef.current;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    const rx = Math.max(-5, Math.min(5, -ny * 5)).toFixed(2);
    const ry = Math.max(-5, Math.min(5, nx * 5)).toFixed(2);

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

  return (
    <div className="team-card-perspective">
      <button
        ref={cardRef}
        type="button"
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        onBlur={resetTilt}
        onClick={(e) => onOpen(index, e.currentTarget)}
        aria-label={`Open full-size view: ${photo.title}`}
        className="team-card-3d group flex w-full flex-col overflow-hidden rounded-md border border-[#27272A] bg-[#111111] p-2.5 text-left active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#2563FF] cursor-pointer"
      >
        <div className="team-layer-photo relative aspect-[3/2] w-full overflow-hidden rounded-sm border border-[#27272A] bg-[#05070D]">
          <img
            src={photo.src}
            alt={photo.alt}
            loading="eager"
            className="h-full w-full object-cover"
            style={{ objectPosition: photo.objectPosition }}
          />
        </div>
        <div className="team-layer-panel mt-2.5 flex items-center justify-between gap-2 px-1 pb-0.5">
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold text-[#F5F5F5]">
              {photo.title}
            </p>
            <p className="truncate font-mono text-[10px] tracking-[0.06em] text-[#A1A1AA]">
              PAST-EDITION ARCHIVE
            </p>
          </div>
          <span className="shrink-0 font-mono text-[10px] text-[#2563FF] group-hover:underline">
            VIEW ↗
          </span>
        </div>
      </button>
    </div>
  );
}

export function GalleryPage() {
  const photos = PAST_GALLERY_PHOTOS;
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".team-heading-reveal"));
    els.forEach((el) => el.classList.add("is-visible"));
  }, []);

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

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <section
      id="gallery-archive"
      className="relative z-10 min-h-screen bg-[#05070D]/92 px-5 pt-28 pb-24 md:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#27272A] pb-6">
          <div>
            <p className="team-heading-reveal font-mono text-[11px] tracking-[0.08em] text-[#2563FF]">
              04 / ARCHIVE GALLERY
            </p>
            <h1 className="team-heading-reveal team-heading-3d mt-2 font-display text-[clamp(34px,4.8vw,56px)] font-bold tracking-[-0.03em]">
              Memories from Past Editions.
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-[#A1A1AA]">
              Past-edition memories from earlier STRIDES &amp; EBHIGNA editions hosted by the Department of CSE (AI) at Pragati University. These archival frames document earlier campus milestones, not 2027 event photographs.
            </p>
          </div>

          <Link
            to="/"
            className="border border-[#27272A] bg-[#111111] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F5F5F5] transition-colors hover:border-[#2563FF] hover:text-[#2563FF]"
          >
            ← Back to Home
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo, index) => (
            <GalleryCard3D
              key={photo.id}
              photo={photo}
              index={index}
              onOpen={(idx, trigger) => {
                lastTriggerRef.current = trigger;
                setActiveIndex(idx);
              }}
            />
          ))}
        </div>
      </div>

      {activePhoto && activeIndex !== null && (
        <div
          className="fixed inset-0 z-[155] flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Past editions gallery lightbox"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeLightbox();
          }}
        >
          <div className="w-full max-w-5xl border border-[#27272A] bg-[#111111] p-4 sm:p-6">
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

            <div className="flex max-h-[72vh] items-center justify-center overflow-hidden bg-[#05070D]">
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="max-h-[72vh] w-auto object-contain"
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
    </section>
  );
}

export default GalleryPage;
