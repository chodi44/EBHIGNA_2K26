import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import type { EventItem } from "../data/ebhignaData";

interface EventModalProps {
  event: EventItem | null;
  onClose: () => void;
}

export function EventModal({ event, onClose }: EventModalProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!event) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [event, onClose]);

  if (!event) return null;

  const rows = [
    { label: "Schedule", value: event.scheduleLabel },
    { label: "Venue", value: event.venueLabel },
    ...(event.awardsLabel ? [{ label: "Awards", value: event.awardsLabel }] : []),
  ];

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/80 p-4"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-modal-title"
        className="w-full max-w-lg border border-[#27272A] bg-[#111111] p-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#27272A] pb-4">
          <div>
            <span
              className="font-mono text-[11px] tracking-[0.08em]"
              style={{ color: event.accentPrimary }}
            >
              {event.number} / EVENT BRIEF
            </span>
            <h3
              id="event-modal-title"
              className="mt-1 font-display text-2xl font-bold tracking-[-0.02em] text-[#F5F5F5]"
            >
              {event.title}
            </h3>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="border border-[#27272A] px-3 py-1.5 font-mono text-[11px] tracking-[0.08em] text-[#F5F5F5] hover:border-[#2563FF] cursor-pointer"
          >
            Close
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
          {event.shortDescription}
        </p>

        <dl className="mt-5 border-t border-[#27272A]">
          {rows.map((r) => (
            <div
              key={r.label}
              className="flex items-center justify-between gap-4 border-b border-[#27272A] py-2.5 text-sm"
            >
              <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA]">
                {r.label}
              </dt>
              <dd className="text-right text-[#F5F5F5]">{r.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            to={`/events/${event.slug}`}
            onClick={onClose}
            style={{ borderColor: event.accentPrimary }}
            className="border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F5F5F5] hover:bg-white/5"
          >
            Full Event Page →
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="border border-[#27272A] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] hover:text-[#F5F5F5] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
