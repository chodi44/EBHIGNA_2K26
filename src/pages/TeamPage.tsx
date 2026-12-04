import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  TEAM_GROUPS,
  TEAM_MISSING_PHOTOS,
  UNIFIED_TEAM_MEMBERS,
  type TeamGroupId,
  type UnifiedTeamMember,
} from "../data/teamDirectoryData";
import { EVENTS } from "../data/ebhignaData";

const TeamTunnelExperience = lazy(() =>
  import("../components/TeamTunnelExperience").then((m) => ({
    default: m.TeamTunnelExperience,
  }))
);
const TeamSquareGridIntro = lazy(() =>
  import("../components/TeamSquareGridIntro").then((m) => ({
    default: m.TeamSquareGridIntro,
  }))
);

type TeamMode = "entry" | "journey" | "directory";

const SESSION_KEY = "ebhigna_team_entered_v1";
const INITIAL_DOCUMENT_PATH = typeof window !== "undefined" ? window.location.pathname : "";

function checkWebglSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function TeamPage() {
  const location = useLocation();
  const forceEntryFromLink = Boolean(
    (location.state as { openEntryTunnel?: boolean } | null)?.openEntryTunnel
  );

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const [webglFailed, setWebglFailed] = useState(() => !checkWebglSupport());

  const [mode, setMode] = useState<TeamMode>(() => {
    if (typeof window === "undefined") return "directory";
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const noWebgl = !checkWebglSupport();
    if (rm || noWebgl) return "directory";
    if (forceEntryFromLink) return "entry";

    const navEntry = window.performance?.getEntriesByType?.("navigation")?.[0] as
      | PerformanceNavigationTiming
      | undefined;
    const reloadedDirectlyOnTeam =
      navEntry?.type === "reload" && INITIAL_DOCUMENT_PATH === "/team";
    const alreadyEntered = window.sessionStorage.getItem(SESSION_KEY) === "1";

    if (reloadedDirectlyOnTeam && alreadyEntered) return "directory";
    return "entry";
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedMember, setSelectedMember] = useState<UnifiedTeamMember | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [groupFilter, setGroupFilter] = useState<"all" | TeamGroupId>("all");
  const lastModalTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        setIsPlaying(false);
        setMode("directory");
      }
    };
    mq.addEventListener("change", onMq);
    return () => mq.removeEventListener("change", onMq);
  }, []);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".team-heading-reveal"));
    els.forEach((el) => el.classList.add("is-visible"));
  }, [mode]);

  // Close profile modal cleanly on Escape WITHOUT unexpectedly restarting tunnel motion
  useEffect(() => {
    if (!selectedMember) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedMember(null);
        requestAnimationFrame(() => lastModalTriggerRef.current?.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedMember]);

  const enterExperience = () => {
    if (reducedMotion || webglFailed) {
      window.sessionStorage.setItem(SESSION_KEY, "1");
      setMode("directory");
      return;
    }
    window.sessionStorage.setItem(SESSION_KEY, "1");
    setActiveIndex(0);
    setIsPlaying(true);
    setMode("journey");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const viewDirectoryNow = () => {
    window.sessionStorage.setItem(SESSION_KEY, "1");
    setIsPlaying(false);
    setMode("directory");
  };

  const handleOpenMemberDetails = (member: UnifiedTeamMember, triggerEl?: HTMLElement | null) => {
    if (triggerEl) lastModalTriggerRef.current = triggerEl;
    setIsPlaying(false); // Opening details always pauses journey motion
    setSelectedMember(member);
  };

  const handleCloseMemberDetails = () => {
    // Closing details intentionally keeps motion paused until visitor clicks Play or Next
    setSelectedMember(null);
    requestAnimationFrame(() => lastModalTriggerRef.current?.focus());
  };

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return UNIFIED_TEAM_MEMBERS.filter((m) => {
      if (groupFilter !== "all" && !m.groupIds.includes(groupFilter)) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.roles.some((r) => r.toLowerCase().includes(q)) ||
        m.groupLabels.some((g) => g.toLowerCase().includes(q)) ||
        (m.eventName && m.eventName.toLowerCase().includes(q))
      );
    });
  }, [groupFilter, searchQuery]);

  const eventNamesOrdered = useMemo(() => EVENTS.map((e) => e.shortTitle), []);

  const renderDirectoryCard = (member: UnifiedTeamMember) => (
    <button
      key={member.id}
      type="button"
      onClick={(e) => handleOpenMemberDetails(member, e.currentTarget)}
      className="team-card-perspective group h-full w-full text-left focus-visible:outline-2 focus-visible:outline-[#2563FF] cursor-pointer"
    >
      <article className="team-card-3d flex h-full flex-col overflow-hidden rounded-md border border-[#27272A] border-t-2 border-t-[#2563FF] bg-[#111111]">
        <div className="team-layer-photo relative aspect-[4/5] w-full overflow-hidden bg-[#05070D]">
          {member.image ? (
            <img
              src={member.image}
              alt={`${member.name} — ${member.primaryRole}`}
              loading="lazy"
              className="h-full w-full object-cover"
              style={{ objectPosition: member.imagePosition }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#080B14] font-display text-3xl font-bold tracking-tight text-[#F5F5F5]">
              {member.initials}
            </div>
          )}
        </div>
        <div className="team-layer-panel flex flex-1 flex-col justify-between bg-[#0B0E17] px-2.5 py-2.5 sm:px-3.5 sm:py-3">
          <div>
            <h3 className="break-words font-display text-sm font-bold leading-snug text-[#F5F5F5] sm:text-base">
              {member.name}
            </h3>
            <p className="mt-1 break-words text-[11px] leading-relaxed text-[#A1A1AA] sm:text-xs">
              {member.primaryRole}
            </p>
          </div>
          {member.roles.length > 1 && (
            <span className="mt-2 inline-block w-fit border border-[#27272A] bg-[#05070D] px-2 py-0.5 font-mono text-[10px] text-[#2563FF]">
              +{member.roles.length - 1} ROLE
            </span>
          )}
        </div>
      </article>
    </button>
  );

  return (
    <div className="min-h-screen bg-[#05070D] text-[#F5F5F5]">
      {/* MODE 1: SQUARE 3D GRID TUNNEL ENTRY SCREEN */}
      {mode === "entry" && (
        <section
          aria-label="Team experience introduction"
          className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-[#05070D] px-5 pt-24 pb-16 text-center md:px-10"
        >
          {!reducedMotion && !webglFailed && (
            <Suspense fallback={null}>
              <TeamSquareGridIntro onWebglFailure={() => setWebglFailed(true)} />
            </Suspense>
          )}

          {/* Soft center radial scrim so center headline and buttons remain razor-sharp */}
          <div
            className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(circle_at_center,rgba(5,7,13,0.82)_0%,rgba(5,7,13,0.45)_44%,rgba(5,7,13,0.12)_100%)]"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto w-full max-w-2xl px-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#2563FF] sm:text-[11px]">
              03 / TEAM · {UNIFIED_TEAM_MEMBERS.length} VERIFIED MEMBERS
            </p>
            <h1 className="team-heading-3d mt-2.5 font-display text-[clamp(30px,6.2vw,64px)] font-bold leading-[1.06] tracking-[-0.03em] text-[#F5F5F5]">
              Meet the complete team.
            </h1>
            <p className="mt-3 text-sm text-[#A1A1AA] sm:mt-4 sm:text-lg">
              The people bringing EBHIGNA to life.
            </p>

            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row">
              <button
                type="button"
                onClick={enterExperience}
                className="min-h-[46px] w-full max-w-[260px] border border-[#2563FF] bg-[#2563FF] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#1D4ED8] sm:w-auto sm:max-w-none cursor-pointer"
              >
                Enter the Experience
              </button>
              <button
                type="button"
                onClick={viewDirectoryNow}
                className="min-h-[46px] w-full max-w-[260px] border border-[#27272A] bg-[#0B0E17]/90 px-6 py-3 font-mono text-xs uppercase tracking-[0.1em] text-[#F5F5F5] transition-colors hover:border-[#2563FF] sm:w-auto sm:max-w-none cursor-pointer"
              >
                View All Members
              </button>
            </div>
          </div>
        </section>
      )}

      {/* MODE 2: 3D TUNNEL EXPERIENCE */}
      {mode === "journey" && (
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[#05070D] font-mono text-xs uppercase tracking-[0.12em] text-[#A1A1AA]">
              Preparing 3D Team Experience...
            </div>
          }
        >
          <TeamTunnelExperience
            members={UNIFIED_TEAM_MEMBERS}
            activeIndex={activeIndex}
            isPlaying={isPlaying}
            onChangeIndex={(next) => setActiveIndex(next)}
            onStep={(delta) =>
              setActiveIndex((prev) =>
                Math.max(0, Math.min(UNIFIED_TEAM_MEMBERS.length - 1, prev + delta))
              )
            }
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onSelectMember={(member) => handleOpenMemberDetails(member)}
            onSkipToDirectory={viewDirectoryNow}
            onComplete={viewDirectoryNow}
            onWebglFailure={() => {
              setWebglFailed(true);
              setIsPlaying(false);
              setMode("directory");
            }}
          />
        </Suspense>
      )}

      {/* MODE 3: COMPLETE ACCESSIBLE HTML DIRECTORY */}
      {mode === "directory" && (
        <section
          id="team-directory"
          aria-label="Complete EBHIGNA 2K27 team directory"
          className="px-5 pt-28 pb-24 md:px-10"
        >
          <div className="mx-auto max-w-7xl">
            {webglFailed && (
              <div
                role="note"
                className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-[#2563FF]/50 bg-[#0B0E17] px-4 py-3 text-xs text-[#A1A1AA]"
              >
                <span>
                  3D WebGL view is unavailable on this browser/device. Showing the complete accessible team directory instead.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (checkWebglSupport()) {
                      setWebglFailed(false);
                      enterExperience();
                    }
                  }}
                  className="border border-[#27272A] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#F5F5F5] hover:border-[#2563FF] cursor-pointer"
                >
                  Retry 3D View
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#27272A] pb-6">
              <div>
                <p className="font-mono text-[11px] tracking-[0.08em] text-[#2563FF]">
                  03 / TEAM · {UNIFIED_TEAM_MEMBERS.length} MEMBERS
                </p>
                <h1 className="team-heading-3d mt-2 font-display text-[clamp(34px,4.8vw,56px)] font-bold tracking-[-0.03em] text-[#F5F5F5]">
                  Meet the complete team.
                </h1>
                <p className="mt-2 text-sm text-[#A1A1AA] sm:text-base">
                  The people bringing EBHIGNA to life.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {!reducedMotion && !webglFailed && (
                  <button
                    type="button"
                    onClick={enterExperience}
                    className="min-h-[42px] border border-[#2563FF] bg-[#2563FF]/15 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F5F5F5] transition-colors hover:bg-[#2563FF] hover:text-white cursor-pointer"
                  >
                    Replay Experience
                  </button>
                )}
                <Link
                  to="/"
                  className="min-h-[42px] inline-flex items-center border border-[#27272A] bg-[#111111] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F5F5F5] transition-colors hover:border-[#2563FF] hover:text-[#2563FF]"
                >
                  ← Back to Home
                </Link>
              </div>
            </div>

            {/* Search & Team Category Filters */}
            <div className="mt-6 flex flex-col gap-4 border-b border-[#27272A] pb-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="w-full lg:max-w-sm">
                <label htmlFor="team-search-input" className="sr-only">
                  Search team members
                </label>
                <input
                  id="team-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, role, or event..."
                  className="min-h-[44px] w-full rounded-sm border border-[#27272A] bg-[#0B0E17] px-3.5 py-2 text-sm text-[#F5F5F5] placeholder-[#71717A] focus:border-[#2563FF] focus:outline-none"
                />
              </div>

              <div
                role="tablist"
                aria-label="Filter team by group"
                className="flex flex-wrap items-center gap-2"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={groupFilter === "all"}
                  onClick={() => setGroupFilter("all")}
                  className={`min-h-[38px] border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] cursor-pointer ${
                    groupFilter === "all"
                      ? "border-[#2563FF] bg-[#2563FF]/20 text-[#F5F5F5]"
                      : "border-[#27272A] bg-[#0B0E17] text-[#A1A1AA] hover:border-[#2563FF]"
                  }`}
                >
                  All ({UNIFIED_TEAM_MEMBERS.length})
                </button>
                {TEAM_GROUPS.map((grp) => (
                  <button
                    key={grp.id}
                    type="button"
                    role="tab"
                    aria-selected={groupFilter === grp.id}
                    onClick={() => setGroupFilter(grp.id)}
                    className={`min-h-[38px] border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] cursor-pointer ${
                      groupFilter === grp.id
                        ? "border-[#2563FF] bg-[#2563FF]/20 text-[#F5F5F5]"
                        : "border-[#27272A] bg-[#0B0E17] text-[#A1A1AA] hover:border-[#2563FF]"
                    }`}
                  >
                    {grp.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            {filteredMembers.length === 0 ? (
              <div className="mt-10 rounded-md border border-[#27272A] bg-[#0B0E17] p-8 text-center">
                <p className="text-sm text-[#A1A1AA]">
                  No team members match &ldquo;{searchQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setGroupFilter("all");
                  }}
                  className="mt-4 border border-[#2563FF] px-4 py-2 font-mono text-xs uppercase tracking-[0.08em] text-[#F5F5F5] hover:bg-[#2563FF] cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="mt-10 space-y-12">
                {TEAM_GROUPS.map((grp) => {
                  const groupMembers = filteredMembers.filter((m) => m.groupIds.includes(grp.id));
                  if (groupMembers.length === 0) return null;

                  if (grp.id === "events") {
                    return (
                      <section key={grp.id} aria-labelledby={`dir-${grp.id}`}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div>
                            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#2563FF]">
                              {grp.orderNumber} / {grp.label}
                            </p>
                            <h2
                              id={`dir-${grp.id}`}
                              className="mt-1 font-display text-2xl font-bold text-[#F5F5F5]"
                            >
                              {grp.label}
                            </h2>
                          </div>
                          <span className="font-mono text-[11px] text-[#71717A]">
                            {groupMembers.length} MEMBERS
                          </span>
                        </div>

                        <div className="mt-6 space-y-8">
                          {eventNamesOrdered.map((eventName) => {
                            const evMembers = groupMembers.filter(
                              (m) => m.eventName === eventName
                            );
                            if (evMembers.length === 0) return null;
                            return (
                              <div key={eventName}>
                                <div className="flex items-center justify-between border-b border-[#27272A] pb-2">
                                  <h3 className="font-display text-lg font-bold text-[#F5F5F5]">
                                    {eventName}
                                  </h3>
                                  <span className="font-mono text-[11px] text-[#A1A1AA]">
                                    {evMembers.length} MEMBERS
                                  </span>
                                </div>
                                <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                                  {evMembers.map(renderDirectoryCard)}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    );
                  }

                  return (
                    <section key={grp.id} aria-labelledby={`dir-${grp.id}`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#27272A] pb-2">
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#2563FF]">
                            {grp.orderNumber} / {grp.label}
                          </p>
                          <h2
                            id={`dir-${grp.id}`}
                            className="mt-1 font-display text-2xl font-bold text-[#F5F5F5]"
                          >
                            {grp.label}
                          </h2>
                        </div>
                        <span className="font-mono text-[11px] text-[#71717A]">
                          {groupMembers.length} MEMBERS
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                        {groupMembers.map(renderDirectoryCard)}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}

            {/* Missing Portraits Transparency Note */}
            {TEAM_MISSING_PHOTOS.length > 0 && (
              <div className="mt-14 border border-[#27272A] bg-[#0B0E17] p-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#2563FF]">
                  PORTRAIT INVENTORY · {TEAM_MISSING_PHOTOS.length} MEMBERS USING INITIALS PLACEHOLDERS
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                  Real portraits are displayed wherever uploaded across the team directory. Verified members currently awaiting individual portrait uploads use initials placeholders:{" "}
                  {TEAM_MISSING_PHOTOS.map((m) => `${m.name} (${m.primaryRole})`).join(" · ")}.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ACCESSIBLE MEMBER PROFILE DETAIL MODAL */}
      {selectedMember && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Profile details for ${selectedMember.name}`}
          className="fixed inset-0 z-[170] flex items-center justify-center bg-black/88 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseMemberDetails();
          }}
        >
          <div className="w-full max-w-xl border border-[#27272A] border-t-2 border-t-[#2563FF] bg-[#0B0E17] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#27272A] pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#2563FF]">
                  {selectedMember.groupLabels.join(" · ")}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#F5F5F5]">
                  {selectedMember.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleCloseMemberDetails}
                aria-label="Close member details"
                className="min-h-[38px] shrink-0 border border-[#27272A] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F5F5F5] hover:border-[#2563FF] cursor-pointer"
              >
                CLOSE
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-5 sm:flex-row">
              <div className="aspect-[4/5] w-full shrink-0 overflow-hidden rounded-sm border border-[#27272A] bg-[#05070D] sm:w-44">
                {selectedMember.image ? (
                  <img
                    src={selectedMember.image}
                    alt={`${selectedMember.name} — ${selectedMember.primaryRole}`}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: selectedMember.imagePosition }}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#080B14] font-display text-4xl font-bold text-[#F5F5F5]">
                    {selectedMember.initials}
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#71717A]">
                    ROLES &amp; RESPONSIBILITIES
                  </p>
                  <ul className="mt-2 space-y-1.5 text-sm text-[#F5F5F5]">
                    {selectedMember.roles.map((r) => (
                      <li key={r}>· {r}</li>
                    ))}
                  </ul>

                  {selectedMember.department && (
                    <p className="mt-4 font-mono text-xs text-[#A1A1AA]">
                      {selectedMember.department}
                    </p>
                  )}

                  {!selectedMember.image && (
                    <p className="mt-4 border border-[#27272A] bg-[#05070D] p-2.5 font-mono text-[10px] leading-relaxed text-[#A1A1AA]">
                      No portrait image provided yet; displaying initials placeholder ({selectedMember.initials}).
                    </p>
                  )}
                </div>

                {mode === "journey" && (
                  <p className="mt-4 font-mono text-[10px] text-[#2563FF]">
                    Journey paused. Click &ldquo;Play&rdquo; or &ldquo;Next&rdquo; after closing to continue.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TeamPage;
