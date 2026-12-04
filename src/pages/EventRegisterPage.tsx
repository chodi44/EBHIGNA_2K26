import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { SITE_METADATA, getEventBySlug } from "../data/ebhignaData";

export function EventRegisterPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const event = getEventBySlug(slug);
  const [formLoaded, setFormLoaded] = useState(false);

  useEffect(() => {
    document.title = event
      ? `Register · ${event.title} — ${SITE_METADATA.fullTitle}`
      : `Registration Not Found — ${SITE_METADATA.fullTitle}`;
    setFormLoaded(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [event]);

  if (!event) {
    return (
      <section className="relative z-10 min-h-[75vh] px-5 pt-32 pb-20 md:px-10">
        <div className="mx-auto max-w-4xl border border-[#27272A] bg-[#0B0E17] p-8 md:p-10">
          <p className="font-mono text-xs tracking-[0.1em] text-[#3B82F6]">404 / NOT FOUND</p>
          <h1 className="mt-3 font-display text-4xl font-bold text-[#F5F5F5]">Event not found.</h1>
          <Link
            to="/"
            state={{ scrollTo: "events" }}
            className="mt-6 inline-flex min-h-[44px] items-center border border-[#27272A] bg-[#111622] px-5 py-2.5 font-mono text-xs tracking-[0.08em] text-[#F5F5F5] transition-colors hover:border-[#2563FF]"
          >
            ← Back to Events
          </Link>
        </div>
      </section>
    );
  }

  const embedHeight = event.embedHeightClass || "h-[2280px] sm:h-[2100px] md:h-[2040px]";
  const primaryBtnText =
    event.slug === "clue-fusion" || event.slug === "bug2gold" ? "#FFFFFF" : "#05070D";

  const handleContinueAfterSubmit = () => {
    navigate(`/events/${event.slug}#register`, {
      state: { registrationAcknowledged: true },
    });
  };

  return (
    <article className="relative z-10 min-h-screen bg-[#05070D] px-4 pt-28 pb-24 text-[#F5F5F5] sm:px-6 md:px-10">
      <div className="mx-auto max-w-4xl">
        {/* Top bar: Back to Event + Fallback */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#27272A] pb-6">
          <Link
            to={`/events/${event.slug}`}
            className="inline-flex min-h-[44px] items-center gap-2 border border-[#27272A] bg-[#0B0F1A] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-[#F5F5F5] transition-colors hover:border-[#3B82F6] focus-visible:outline-2"
          >
            ← Back to Event
          </Link>

          {event.googleFormUrl && (
            <a
              href={event.googleFormUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ borderColor: `${event.accentPrimary}88` }}
              className="inline-flex min-h-[44px] items-center gap-2 border bg-[#0A0E17] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-[#E4E4E7] transition-colors hover:bg-white/10"
            >
              Open Google Form in new tab ↗
            </a>
          )}
        </div>

        {/* Event Identity Header */}
        <header className="mt-8 text-center">
          <p
            className="font-mono text-xs font-semibold uppercase tracking-[0.14em]"
            style={{ color: event.accentTertiary || event.accentPrimary }}
          >
            {SITE_METADATA.fullTitle} · Event {event.number}
          </p>
          <h1 className="mt-3 font-display text-[clamp(34px,5.5vw,58px)] font-bold leading-[0.98] tracking-[-0.03em] text-[#F5F5F5]">
            {event.title}
          </h1>
          {event.subtitle && (
            <p className="mt-2 font-display text-lg font-medium text-[#D4D4D8] sm:text-xl">
              {event.subtitle}
            </p>
          )}
          <p className="mt-3 font-mono text-sm tracking-[0.04em] text-[#A1A1AA]">
            {event.scheduleLabel} · {event.venueLabel}
          </p>
        </header>

        {/* Embedded Official Google Form */}
        {event.googleFormEmbedUrl && event.googleFormUrl && (
          <div className="mx-auto mt-8 max-w-[760px]">
            <div
              className="relative overflow-hidden border bg-[#0A0E17] p-2 sm:p-3"
              style={{
                borderColor: `${event.accentPrimary}55`,
                borderTopWidth: "2px",
                borderTopColor: event.accentPrimary,
              }}
            >
              {!formLoaded && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex h-[240px] flex-col items-center justify-center gap-3 px-6 text-center"
                >
                  <div
                    className="h-6 w-6 animate-spin rounded-full border-2 border-t-transparent motion-reduce:animate-none"
                    style={{
                      borderColor: `${event.accentPrimary}`,
                      borderTopColor: "transparent",
                    }}
                  />
                  <p className="font-mono text-xs uppercase tracking-[0.1em] text-[#A1A1AA]">
                    Loading official Google Form…
                  </p>
                </div>
              )}

              <iframe
                src={event.googleFormEmbedUrl}
                title={`Official Google Form registration for ${event.title}`}
                onLoad={() => setFormLoaded(true)}
                className={`w-full border-0 bg-white transition-opacity duration-200 ${
                  formLoaded ? `${embedHeight} opacity-100` : "h-0 opacity-0"
                }`}
              >
                Loading official Google Form…
              </iframe>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <a
                href={event.googleFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: event.accentTertiary || event.accentPrimary }}
                className="inline-flex min-h-[44px] items-center font-mono text-xs uppercase tracking-[0.08em] underline-offset-4 hover:underline"
              >
                Open Google Form in new tab ↗
              </a>
              <span className="text-xs text-[#94A3B8]">
                Google’s confirmation inside the form confirms submission.
              </span>
            </div>

            {/* Post-Submission Return Action */}
            <div className="mt-8 border border-[#27272A] bg-[#0A0E17] p-6 text-center sm:p-8">
              <button
                type="button"
                onClick={handleContinueAfterSubmit}
                style={{ backgroundColor: event.accentPrimary, color: primaryBtnText }}
                className="inline-flex min-h-[48px] w-full items-center justify-center px-7 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-opacity hover:opacity-90 sm:w-auto cursor-pointer"
              >
                Already submitted? Continue →
              </button>
              <p className="mt-3 text-sm text-[#A1A1AA]">
                Continue after you see Google’s submission confirmation.
              </p>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
