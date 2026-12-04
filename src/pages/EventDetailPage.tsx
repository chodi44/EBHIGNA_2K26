import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ConfettiBurst } from "../components/ConfettiBurst";
import {
  EVENTS,
  SITE_METADATA,
  type EventAccentKey,
  getEventBySlug,
} from "../data/ebhignaData";

function EventHeroMotif({
  slug,
  primary,
  secondary,
}: {
  slug: EventAccentKey;
  primary: string;
  secondary: string;
}) {
  if (slug === "clue-fusion") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 800 320"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.045]"
        preserveAspectRatio="xMidYMid slice"
      >
        <g stroke={primary} strokeWidth="1" fill="none">
          <path d="M40 70 L200 130 L390 60 L580 150 L740 80" />
          <path d="M100 240 L290 170 L490 230 L690 190" stroke={secondary} />
          <path d="M200 130 L290 170 M390 60 L490 230 M580 150 L690 190" />
        </g>
        <g fill={primary}>
          {[
            [40, 70],
            [200, 130],
            [390, 60],
            [580, 150],
            [740, 80],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="4" />
          ))}
        </g>
        <g fill={secondary}>
          {[
            [100, 240],
            [290, 170],
            [490, 230],
            [690, 190],
          ].map(([cx, cy], i) => (
            <rect key={i} x={cx - 4} y={cy - 4} width="8" height="8" rx="1.5" />
          ))}
        </g>
      </svg>
    );
  }

  if (slug === "bug2gold") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 800 320"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.045]"
        preserveAspectRatio="xMidYMid slice"
      >
        <g fontFamily="monospace" fontSize="14" fill={primary}>
          <text x="36" y="64">{`if (bugFound) { patch(); return gold; }`}</text>
          <text x="430" y="112" fill={secondary}>{`// round_01: ERRATIX -> solve()`}</text>
          <text x="80" y="210">{`while (!decoded) trace(clue);`}</text>
          <text x="410" y="268" fill={secondary}>{`output => reconstruct(source);`}</text>
        </g>
        <g stroke={primary} strokeWidth="0.75" opacity="0.5">
          <line x1="0" y1="160" x2="800" y2="160" />
          <line x1="400" y1="0" x2="400" y2="320" />
        </g>
      </svg>
    );
  }

  if (slug === "apex-ai") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 800 320"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.045]"
        preserveAspectRatio="xMidYMid slice"
      >
        <g stroke={primary} strokeWidth="1" fill="none">
          <circle cx="620" cy="140" r="54" />
          <circle cx="620" cy="140" r="96" strokeDasharray="6 6" />
          <circle cx="620" cy="140" r="138" stroke={secondary} strokeOpacity="0.6" />
          <line x1="460" y1="140" x2="780" y2="140" />
          <line x1="620" y1="10" x2="620" y2="270" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 800 320"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.08]"
      preserveAspectRatio="xMidYMid slice"
    >
      <g stroke={primary} strokeWidth="1.1" fill="none">
        <path d="M540 90 A72 72 0 1 1 488 195" />
        <path d="M475 160 A72 72 0 0 1 595 75" stroke={secondary} />
        <circle cx="560" cy="155" r="110" strokeDasharray="4 8" />
      </g>
    </svg>
  );
}

export function EventDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { hash, state } = useLocation();
  const navigate = useNavigate();
  const event = getEventBySlug(slug);
  const [posterOpen, setPosterOpen] = useState(false);
  const [confettiBurstKey, setConfettiBurstKey] = useState(0);
  const posterTriggerRef = useRef<HTMLButtonElement | null>(null);
  const modalCloseRef = useRef<HTMLButtonElement | null>(null);

  const isAcknowledged = Boolean(
    (state as { registrationAcknowledged?: boolean } | null)?.registrationAcknowledged
  );

  useEffect(() => {
    document.title = event
      ? `${event.title} — ${SITE_METADATA.fullTitle}`
      : `Event Not Found — ${SITE_METADATA.fullTitle}`;

    if (hash === "#register") {
      requestAnimationFrame(() => {
        const el = document.getElementById("register");
        if (el) {
          const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [event, hash]);

  useEffect(() => {
    if (isAcknowledged && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setConfettiBurstKey((k) => k + 1);
    }
  }, [isAcknowledged]);

  useEffect(() => {
    if (!posterOpen) return;
    modalCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPosterOpen(false);
        requestAnimationFrame(() => posterTriggerRef.current?.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [posterOpen]);

  const closePosterModal = () => {
    setPosterOpen(false);
    requestAnimationFrame(() => posterTriggerRef.current?.focus());
  };

  const handleBackToEventDetails = () => {
    if (!event) return;
    navigate(`/events/${event.slug}`, { replace: true });
    requestAnimationFrame(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
  };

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

  const primaryCoordinators = [...event.facultyCoordinators, ...event.studentCoordinators];
  const participationRules = event.participationRules ?? event.guidelines;
  const evaluationRules = event.evaluationRules ?? [];
  const posterSrc = event.posterAsset ?? SITE_METADATA.posterAsset;
  const accentText = event.accentTertiary || event.accentPrimary;

  const eventFacts = [
    { label: "Date", value: event.dateLabel || "8 January 2027" },
    { label: "Time", value: event.timeLabel || "10:00 AM IST" },
    { label: "Venue", value: event.venueLabel },
    ...(event.awardsLabel ? [{ label: "Awards", value: event.awardsLabel }] : []),
  ];

  const factGridCols =
    eventFacts.length >= 4
      ? "sm:grid-cols-2 lg:grid-cols-4"
      : "sm:grid-cols-3";

  const registerHref = `/events/${event.slug}/register`;
  const primaryBtnText =
    event.slug === "clue-fusion" || event.slug === "bug2gold" ? "#FFFFFF" : "#05070D";

  return (
    <article className="relative z-10 min-h-screen overflow-x-clip bg-[#05070D] px-5 pt-28 pb-24 text-[#F5F5F5] md:px-10">
      <ConfettiBurst burstKey={confettiBurstKey} />

      <div className="mx-auto max-w-6xl">
        {/* 1. BACK TO EVENTS & IDENTITY */}
        <nav
          aria-label="Event navigation"
          className="flex flex-wrap items-center justify-between gap-4 pb-8"
        >
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <Link
              to="/"
              state={{ scrollTo: "events" }}
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#27272A] bg-[#0B0F1A] px-4 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[#F5F5F5] transition-colors hover:border-[#3B82F6]"
            >
              ← Back to Events
            </Link>
            <span
              className="font-mono text-xs font-semibold uppercase tracking-[0.1em]"
              style={{ color: accentText }}
            >
              Event {event.number} · {SITE_METADATA.fullTitle}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#rules"
              className="inline-flex min-h-[44px] items-center border border-[#27272A] px-4 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[#D4D4D8] transition-colors hover:border-[#3B82F6] hover:text-[#F5F5F5]"
            >
              Rules ↓
            </a>
            <Link
              to={registerHref}
              style={{ backgroundColor: event.accentPrimary, color: primaryBtnText }}
              className="inline-flex min-h-[44px] items-center px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-opacity hover:opacity-90"
            >
              Official Registration Open →
            </Link>
          </div>
        </nav>

        {/* 2. HERO: Title, Tagline, Short Description, Details & Complete Poster */}
        <header className="relative pb-12">
          <EventHeroMotif
            slug={event.slug}
            primary={event.accentPrimary}
            secondary={event.accentSecondary}
          />

          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Desktop left: info / Mobile top: title, key details, registration button */}
            <div className="lg:col-span-6">
              <p
                className="font-mono text-xs font-semibold uppercase tracking-[0.14em]"
                style={{ color: accentText }}
              >
                {SITE_METADATA.parentFestival} · {SITE_METADATA.departmentShort}
              </p>

              <h1 className="mt-3 font-display text-[clamp(42px,6vw,72px)] font-bold leading-[0.95] tracking-[-0.03em] text-[#F5F5F5]">
                {event.title}
              </h1>

              {event.subtitle &&
                event.subtitle.toLowerCase() !==
                  (event.heroSubtitle || event.tagline).toLowerCase() && (
                  <p className="mt-2 font-display text-xl font-semibold tracking-[0.01em] text-[#E4E4E7] sm:text-2xl">
                    {event.subtitle}
                  </p>
                )}

              <p
                className="mt-3 font-display text-xl font-semibold tracking-[-0.01em] sm:text-2xl"
                style={{ color: accentText }}
              >
                {event.heroSubtitle || event.tagline}
              </p>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#D4D4D8] sm:text-lg">
                {event.overview}
              </p>

              {/* Key Date / Time / Venue visible right under intro on mobile & desktop */}
              <div
                className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-l-2 pl-4 font-mono text-sm text-[#E4E4E7]"
                style={{ borderColor: event.accentPrimary }}
              >
                <span className="whitespace-nowrap">{event.dateLabel || "8 January 2027"}</span>
                <span className="whitespace-nowrap text-[#A1A1AA]">
                  {event.timeLabel || "10:00 AM IST"}
                </span>
                <span className="whitespace-nowrap">{event.venueLabel}</span>
              </div>

              {/* 4. PRIMARY BUTTON */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to={registerHref}
                  style={{ backgroundColor: event.accentPrimary, color: primaryBtnText }}
                  className="inline-flex min-h-[48px] w-full items-center justify-center px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-opacity hover:opacity-90 sm:w-auto"
                >
                  Official Registration Open →
                </Link>
                <a
                  href="#rules"
                  className="inline-flex min-h-[48px] w-full items-center justify-center border border-[#27272A] bg-[#0B0F1A] px-6 py-3.5 font-mono text-xs uppercase tracking-[0.1em] text-[#E4E4E7] transition-colors hover:border-[#3B82F6] hover:text-white sm:w-auto"
                >
                  Rules & Details ↓
                </a>
              </div>
            </div>

            {/* Desktop right / Mobile stacked below button: Complete Uncropped Official Poster */}
            <div className="lg:col-span-6">
              <button
                ref={posterTriggerRef}
                type="button"
                onClick={() => setPosterOpen(true)}
                aria-label={`Open full-size official poster for ${event.title}`}
                style={{
                  borderColor: `${event.accentPrimary}55`,
                  borderTopColor: event.accentPrimary,
                  borderTopWidth: "2px",
                }}
                className="group block w-full overflow-hidden border bg-[#0A0E17] p-2.5 text-left transition-colors hover:bg-[#0E1422] focus-visible:outline-2 cursor-pointer"
              >
                <div className="overflow-hidden bg-[#05070D]">
                  <img
                    src={posterSrc}
                    alt={`Official ${event.title} poster — ${SITE_METADATA.fullTitle} (${event.scheduleLabel}, ${event.venueLabel})`}
                    width={1280}
                    height={790}
                    className="h-auto w-full object-contain"
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-3 px-1 pb-0.5">
                  <span className="font-mono text-xs tracking-[0.06em] text-[#A1A1AA]">
                    Official Event Poster · {event.shortTitle}
                  </span>
                  <span
                    className="font-mono text-xs font-medium group-hover:underline"
                    style={{ color: accentText }}
                  >
                    Enlarge poster ↗
                  </span>
                </div>
              </button>
            </div>
          </div>
        </header>

        {/* 3. CLEAR DATE, TIME, VENUE (& AWARDS IF SUPPORTED) */}
        <section
          aria-label="Event facts"
          className="border-y border-[#27272A] bg-[#080B13] py-6"
        >
          <dl className={`grid grid-cols-1 gap-6 divide-y divide-[#27272A] sm:divide-y-0 lg:divide-x ${factGridCols}`}>
            {eventFacts.map((fact, idx) => (
              <div
                key={fact.label}
                className={`${idx > 0 ? "pt-5 sm:pt-0 lg:pl-6" : ""}`}
              >
                <dt className="font-mono text-xs uppercase tracking-[0.1em] text-[#94A3B8]">
                  {fact.label}
                </dt>
                <dd className="mt-2 font-display text-lg font-semibold leading-snug text-[#F5F5F5]">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* 5A. ABOUT / FORMAT HIGHLIGHT (Four clues / Rounds / Event highlights) */}
        {event.clueExample && (
          <section className="py-14" aria-labelledby="clue-example-heading">
            <div className="max-w-3xl">
              <p
                className="font-mono text-xs font-semibold uppercase tracking-[0.12em]"
                style={{ color: accentText }}
              >
                01 / Sample Challenge
              </p>
              <h2
                id="clue-example-heading"
                className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-[#F5F5F5] sm:text-4xl"
              >
                Four clues. One connection.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#A1A1AA]">
                {event.clueExample.promptLabel}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {event.clueExample.clues.map((clue) => (
                <div
                  key={clue.number}
                  className="flex flex-col justify-between border border-[#27272A] bg-[#0A0E17] p-5"
                  style={{ borderTopWidth: "2px", borderTopColor: event.accentPrimary }}
                >
                  <div>
                    <span
                      className="font-mono text-xs font-semibold tracking-[0.12em]"
                      style={{ color: accentText }}
                    >
                      CLUE {clue.number}
                    </span>
                    <h3 className="mt-3 font-display text-xl font-bold text-[#F5F5F5]">
                      {clue.label}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">{clue.hint}</p>
                </div>
              ))}
            </div>

            <div
              className="mt-5 flex flex-col justify-between gap-4 border-l-2 bg-[#0B1222] px-6 py-5 sm:flex-row sm:items-center"
              style={{ borderColor: event.accentSecondary }}
            >
              <div>
                <p
                  className="font-mono text-xs uppercase tracking-[0.1em]"
                  style={{ color: accentText }}
                >
                  Unifying Answer
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-[#F5F5F5]">
                  → {event.clueExample.solution}
                </p>
              </div>
              <p className="max-w-xl text-sm leading-relaxed text-[#D4D4D8] sm:text-base">
                {event.clueExample.explanation}
              </p>
            </div>
          </section>
        )}

        {event.rounds && (
          <section className="py-14" aria-labelledby="rounds-heading">
            <div className="max-w-3xl">
              <p
                className="font-mono text-xs font-semibold uppercase tracking-[0.12em]"
                style={{ color: accentText }}
              >
                01 / Competition Structure
              </p>
              <h2
                id="rounds-heading"
                className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-[#F5F5F5] sm:text-4xl"
              >
                Three progressive rounds.
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {event.rounds.map((round, idx) => (
                <div
                  key={round.title}
                  className="border border-[#27272A] bg-[#0A0E17] p-6"
                  style={{
                    borderTopWidth: "2px",
                    borderTopColor: idx === 1 ? event.accentSecondary : event.accentPrimary,
                  }}
                >
                  <p
                    className="font-mono text-xs font-semibold tracking-[0.12em]"
                    style={{ color: idx === 1 ? event.accentSecondary : accentText }}
                  >
                    ROUND 0{idx + 1}
                  </p>
                  <h3 className="mt-3 font-display text-xl font-bold text-[#F5F5F5]">
                    {round.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-[#D4D4D8]">{round.summary}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {event.highlightPoints && (
          <section className="py-14" aria-labelledby="highlights-heading">
            <div className="max-w-3xl">
              <p
                className="font-mono text-xs font-semibold uppercase tracking-[0.12em]"
                style={{ color: accentText }}
              >
                01 / Event Highlights
              </p>
              <h2
                id="highlights-heading"
                className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-[#F5F5F5] sm:text-4xl"
              >
                What to expect.
              </h2>
            </div>

            <div
              className={`mt-8 grid grid-cols-1 gap-5 ${
                event.highlightPoints.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
              }`}
            >
              {event.highlightPoints.map((pt, idx) => (
                <div
                  key={pt.label}
                  className="border border-[#27272A] bg-[#0A0E17] p-6"
                  style={{
                    borderTopWidth: "2px",
                    borderTopColor: idx === 1 ? event.accentSecondary : event.accentPrimary,
                  }}
                >
                  <p
                    className="font-mono text-xs font-semibold tracking-[0.12em]"
                    style={{ color: accentText }}
                  >
                    FOCUS 0{idx + 1}
                  </p>
                  <h3 className="mt-3 font-display text-xl font-bold text-[#F5F5F5]">
                    {pt.label}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-[#A1A1AA]">{pt.detail}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5B. VERIFIED RULES & EVALUATION */}
        <section
          id="rules"
          aria-labelledby="rules-heading"
          className="scroll-mt-24 border-t border-[#27272A] py-14"
        >
          <div>
            <p
              className="font-mono text-xs font-semibold uppercase tracking-[0.12em]"
              style={{ color: accentText }}
            >
              02 / Rules & Judging
            </p>
            <h2
              id="rules-heading"
              className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-[#F5F5F5] sm:text-4xl"
            >
              Rules & Evaluation
            </h2>
          </div>

          <div
            className={`mt-10 grid grid-cols-1 gap-10 lg:gap-14 ${
              evaluationRules.length > 0 ? "lg:grid-cols-2" : ""
            }`}
          >
            <div>
              <h3 className="border-b border-[#27272A] pb-3 font-display text-xl font-bold text-[#F5F5F5]">
                How to participate
              </h3>
              <ol className="mt-6 space-y-5">
                {participationRules.map((rule, idx) => (
                  <li key={rule} className="flex items-start gap-4">
                    <span
                      className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center font-mono text-xs font-bold"
                      style={{
                        backgroundColor: `${event.accentPrimary}22`,
                        color: accentText,
                      }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <p className="text-base leading-relaxed text-[#D4D4D8]">{rule}</p>
                  </li>
                ))}
              </ol>
            </div>

            {evaluationRules.length > 0 && (
              <div>
                <h3 className="border-b border-[#27272A] pb-3 font-display text-xl font-bold text-[#F5F5F5]">
                  How entries are evaluated
                </h3>
                <ol className="mt-6 space-y-5">
                  {evaluationRules.map((rule, idx) => (
                    <li key={rule} className="flex items-start gap-4">
                      <span
                        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center font-mono text-xs font-bold"
                        style={{
                          backgroundColor: `${event.accentPrimary}22`,
                          color: accentText,
                        }}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <p className="text-base leading-relaxed text-[#D4D4D8]">{rule}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </section>

        {/* 6. EVENT COORDINATORS */}
        <section
          aria-labelledby="coordinators-heading"
          className="border-t border-[#27272A] py-14"
        >
          <div className="max-w-3xl">
            <p
              className="font-mono text-xs font-semibold uppercase tracking-[0.12em]"
              style={{ color: accentText }}
            >
              03 / Event Leadership
            </p>
            <h2
              id="coordinators-heading"
              className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-[#F5F5F5] sm:text-4xl"
            >
              Coordinators
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {primaryCoordinators.map((person) => (
              <div
                key={person.id}
                className="flex flex-col overflow-hidden border border-[#27272A] bg-[#0A0E17]"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#05070D]">
                  {person.image ? (
                    <img
                      src={person.image}
                      alt={person.name}
                      className="h-full w-full object-cover"
                      style={{ objectPosition: person.imagePosition || "50% 14%" }}
                    />
                  ) : (
                    <div
                      className="flex h-full items-center justify-center font-display text-3xl font-bold"
                      style={{ color: accentText }}
                    >
                      {person.initials}
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <p className="font-display text-xl font-bold leading-snug text-[#F5F5F5]">
                    {person.name}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#D4D4D8]">{person.role}</p>
                  <p className="mt-1 font-mono text-xs text-[#94A3B8]">
                    {person.department || SITE_METADATA.department}
                  </p>
                  {person.posterAlias && (
                    <p className="mt-2 text-xs text-[#A1A1AA]">{person.posterAlias}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {event.coordinatorReconciliationNote && (
            <p className="mt-5 border-l-2 border-[#F59E0B] bg-[#0B0F1A] px-4 py-3 text-sm text-[#D4D4D8]">
              Note: {event.coordinatorReconciliationNote}
            </p>
          )}

          {event.subCoordinators.length > 0 && (
            <div className="mt-12 border-t border-[#27272A] pt-8">
              <h3 className="font-display text-xl font-bold text-[#F5F5F5]">
                Student Sub-Coordinators
              </h3>
              <ul className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                {event.subCoordinators.map((sub, idx) => (
                  <li
                    key={sub.rollNo}
                    className="flex items-baseline gap-3 border-b border-[#27272A]/80 pb-3"
                  >
                    <span
                      className="font-mono text-xs font-semibold"
                      style={{ color: accentText }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="truncate text-base font-medium text-[#F5F5F5]">
                      {sub.name}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#27272A] pt-8">
            <p className="text-base text-[#A1A1AA]">
              Questions regarding rules or participation for {event.shortTitle}?
            </p>
            <a
              href={`mailto:${SITE_METADATA.officialEmail}?subject=${encodeURIComponent(
                `EBHIGNA 2K27 — ${event.title} Query`
              )}`}
              style={{ backgroundColor: event.accentPrimary, color: primaryBtnText }}
              className="inline-flex min-h-[44px] items-center gap-2 px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-opacity hover:opacity-90"
            >
              Contact Event Organizers ↗
            </a>
          </div>
        </section>

        {/* #register: DEDICATED REGISTRATION CTA & POST-SUBMIT ACKNOWLEDGEMENT */}
        <section
          id="register"
          aria-labelledby="register-heading"
          className="scroll-mt-24 border-t border-[#27272A] py-14"
        >
          {isAcknowledged ? (
            <div
              className="border bg-[#0A0E17] p-6 sm:p-10"
              style={{ borderColor: `${event.accentPrimary}88` }}
            >
              <div className="max-w-2xl">
                <p
                  className="font-mono text-xs uppercase tracking-[0.12em]"
                  style={{ color: accentText }}
                >
                  {event.title} · {event.scheduleLabel} · {event.venueLabel}
                </p>
                <h2
                  id="register-heading"
                  className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-[#F5F5F5] sm:text-4xl"
                >
                  Thank you for participating!
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#D4D4D8] sm:text-lg">
                  If Google showed a submission confirmation, your response was submitted.
                </p>
              </div>

              <div className="mt-10 border-t border-[#27272A] pt-8">
                <h3 className="font-display text-2xl font-bold text-[#F5F5F5]">
                  Would you like to register for another event?
                </h3>
                <p className="mt-2 text-sm text-[#A1A1AA]">
                  Each event requires its own form submission.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
                  {EVENTS.filter((e) => e.slug !== event.slug).map((other) => (
                    <div
                      key={other.id}
                      className="flex flex-col justify-between border border-[#27272A] bg-[#05070D] p-5"
                      style={{ borderTopWidth: "2px", borderTopColor: other.accentPrimary }}
                    >
                      <div>
                        <span
                          className="font-mono text-xs font-semibold tracking-[0.1em]"
                          style={{ color: other.accentTertiary || other.accentPrimary }}
                        >
                          EVENT {other.number}
                        </span>
                        <h4 className="mt-2 font-display text-xl font-bold text-[#F5F5F5]">
                          {other.shortTitle}
                        </h4>
                        <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                          {other.shortDescription}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-3">
                        <Link
                          to={`/events/${other.slug}/register`}
                          style={{
                            backgroundColor: other.accentPrimary,
                            color:
                              other.slug === "clue-fusion" || other.slug === "bug2gold"
                                ? "#FFFFFF"
                                : "#05070D",
                          }}
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-opacity hover:opacity-90"
                        >
                          Register →
                        </Link>
                        <Link
                          to={`/events/${other.slug}`}
                          className="inline-flex min-h-[44px] items-center justify-center border border-[#27272A] px-3.5 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-[#D4D4D8] transition-colors hover:border-[#F5F5F5] hover:text-white"
                        >
                          Details
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={handleBackToEventDetails}
                    style={{ backgroundColor: event.accentPrimary, color: primaryBtnText }}
                    className="inline-flex min-h-[46px] items-center justify-center px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    Back to event details
                  </button>
                  <Link
                    to={registerHref}
                    className="inline-flex min-h-[46px] items-center justify-center border border-[#27272A] bg-[#05070D] px-5 py-3 font-mono text-xs uppercase tracking-[0.08em] text-[#D4D4D8] transition-colors hover:border-[#3B82F6] hover:text-white"
                  >
                    Open {event.shortTitle} form again
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div
              className="border bg-[#0A0E17] p-6 sm:p-10"
              style={{ borderColor: `${event.accentPrimary}55` }}
            >
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div>
                  <p
                    className="font-mono text-sm tracking-[0.04em]"
                    style={{ color: accentText }}
                  >
                    {event.scheduleLabel} · {event.venueLabel}
                  </p>
                  <h2
                    id="register-heading"
                    className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-[#F5F5F5] sm:text-4xl"
                  >
                    Register for {event.shortTitle}
                  </h2>
                  <p className="mt-3 max-w-xl text-base leading-relaxed text-[#D4D4D8]">
                    Open our dedicated registration page to complete the official {event.shortTitle}{" "}
                    Google Form.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    to={registerHref}
                    style={{ backgroundColor: event.accentPrimary, color: primaryBtnText }}
                    className="inline-flex min-h-[48px] items-center justify-center px-7 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-opacity hover:opacity-90"
                  >
                    Official Registration Open →
                  </Link>
                  {event.googleFormUrl && (
                    <a
                      href={event.googleFormUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center justify-center border border-[#27272A] bg-[#05070D] px-5 py-3.5 font-mono text-xs uppercase tracking-[0.08em] text-[#F5F5F5] transition-colors hover:border-[#3B82F6]"
                    >
                      Open Google Form in new tab ↗
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 7. OTHER EVENTS */}
        {!isAcknowledged && (
          <section
            id="other-events"
            tabIndex={-1}
            aria-labelledby="other-events-heading"
            className="scroll-mt-24 border-t border-[#27272A] pt-14 outline-none"
          >
            <p
              className="font-mono text-xs font-semibold uppercase tracking-[0.12em]"
              style={{ color: accentText }}
            >
              04 / Explore More
            </p>
            <h2
              id="other-events-heading"
              className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-[#F5F5F5]"
            >
              Other Events
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {EVENTS.filter((e) => e.slug !== event.slug).map((other) => (
                <Link
                  key={other.id}
                  to={`/events/${other.slug}`}
                  className="group flex flex-col justify-between border border-[#27272A] bg-[#0A0E17] p-6 transition-colors hover:border-[#F5F5F5]/60"
                  style={{ borderTopWidth: "2px", borderTopColor: other.accentPrimary }}
                >
                  <div>
                    <span
                      className="font-mono text-xs font-semibold tracking-[0.1em]"
                      style={{ color: other.accentTertiary || other.accentPrimary }}
                    >
                      EVENT {other.number}
                    </span>
                    <h3 className="mt-2 font-display text-xl font-bold text-[#F5F5F5]">
                      {other.shortTitle}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                      {other.shortDescription}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center font-mono text-xs uppercase tracking-[0.08em] text-[#F5F5F5] group-hover:underline">
                    View Event →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Accessible Enlarged Poster Viewer */}
      {posterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${event.title} enlarged official poster`}
          onClick={(e) => {
            if (e.target === e.currentTarget) closePosterModal();
          }}
          className="fixed inset-0 z-[160] flex items-center justify-center bg-black/85 p-4 sm:p-8"
        >
          <div className="relative max-h-[92vh] w-full max-w-5xl border border-[#27272A] bg-[#05070D] p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <p
                className="font-mono text-xs uppercase tracking-[0.1em]"
                style={{ color: accentText }}
              >
                {event.title} · Official Poster
              </p>
              <button
                ref={modalCloseRef}
                type="button"
                onClick={closePosterModal}
                className="inline-flex min-h-[44px] items-center border border-[#27272A] bg-[#111622] px-4 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[#F5F5F5] hover:border-[#3B82F6] cursor-pointer"
              >
                Close ✕
              </button>
            </div>
            <img
              src={posterSrc}
              alt={`Official ${event.title} poster — ${SITE_METADATA.fullTitle}`}
              className="max-h-[76vh] w-full object-contain"
            />
          </div>
        </div>
      )}
    </article>
  );
}
