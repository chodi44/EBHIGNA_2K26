import { Link } from "react-router-dom";
import {
  EVENTS,
  FACULTY_COORDINATORS,
  HOD_PROFILE,
  MEDIA_COORDINATORS,
  STUDENT_COORDINATORS,
  TECH_COORDINATORS,
  WEBSITE_DESIGNER,
  type PersonProfile,
} from "../data/ebhignaData";
import { TeamCard3D } from "./TeamCard3D";

function buildInitials(name: string): string {
  const parts = name
    .replace(/[^a-zA-Z\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "EB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface TeamDirectorySectionProps {
  mode: "home" | "page";
}

export function TeamDirectorySection({ mode }: TeamDirectorySectionProps) {
  const isFullPage = mode === "page";

  const jumpTargets = [
    { id: "team-leadership", label: "HoD" },
    { id: "team-faculty", label: "Faculty" },
    { id: "team-students", label: "Students" },
    { id: "team-events", label: "Event Teams" },
    { id: "team-tech", label: "Tech" },
    { id: "team-media", label: "Media" },
    { id: "team-website-designer", label: "Website Designer" },
  ];

  const jumpTo = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  // Collect verified missing-photo members for transparent reporting on /team
  const missingPhotoMembers: { name: string; group: string }[] = [
    ...TECH_COORDINATORS.filter((m) => !m.image).map((m) => ({
      name: m.name,
      group: "Tech Coordinators",
    })),
    ...MEDIA_COORDINATORS.filter((m) => !m.image).map((m) => ({
      name: m.name,
      group: "Media Coordinators",
    })),
    ...EVENTS.flatMap((ev) => [
      ...ev.facultyCoordinators
        .filter((m) => !m.image)
        .map((m) => ({ name: m.name, group: `${ev.shortTitle} Faculty` })),
      ...ev.studentCoordinators
        .filter((m) => !m.image)
        .map((m) => ({ name: m.name, group: `${ev.shortTitle} Student Coordinators` })),
      ...ev.subCoordinators
        .filter((sub) => !sub.image)
        .map((sub) => ({
          name: sub.name,
          group: `${ev.shortTitle} Sub-Coordinators`,
        })),
    ]),
    ...WEBSITE_DESIGNER.filter((m) => !m.image).map((m) => ({
      name: m.name,
      group: "Website Designer",
    })),
  ];

  const gridClass =
    "mt-4 grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 items-stretch";

  return (
    <section
      id="team"
      className={`relative z-10 border-t border-[#27272A] bg-[#05070D]/92 px-5 md:px-10 ${
        isFullPage ? "pt-28 pb-24" : "py-20 md:py-24"
      }`}
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="team-heading-reveal font-mono text-[11px] tracking-[0.08em] text-[#2563FF]">
              03 / TEAM
            </p>
            <h2 className="team-heading-reveal team-heading-3d mt-2 font-display text-[clamp(34px,4.8vw,56px)] font-bold tracking-[-0.03em]">
              Meet the complete team.
            </h2>
            {!isFullPage && (
              <p className="mt-2 font-sans text-sm text-[#A1A1AA] sm:text-base">
                The people bringing EBHIGNA to life.
              </p>
            )}
          </div>

          {isFullPage ? (
            <Link
              to="/"
              className="border border-[#27272A] bg-[#111111] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F5F5F5] transition-colors hover:border-[#2563FF] hover:text-[#2563FF]"
            >
              ← Back to Home
            </Link>
          ) : (
            <Link
              to="/team"
              state={{ openEntryTunnel: true }}
              className="team-cta-blink inline-flex min-h-[44px] items-center gap-2.5 border border-[#2563FF]/90 bg-[#2563FF]/15 px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#F5F5F5] transition-colors hover:border-[#2563FF] hover:bg-[#2563FF] hover:text-white focus-visible:border-[#2563FF] focus-visible:bg-[#2563FF] focus-visible:text-white"
            >
              <span
                className="hud-blink inline-block h-2 w-2 rounded-full bg-[#60A5FA]"
                aria-hidden="true"
              />
              <span>Meet the Full Team</span>
              <span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>

        {/* HOMEPAGE PREVIEW: Centered HoD card above Faculty and Student Coordinator rows */}
        {!isFullPage && (
          <>
            <div className="mt-10 flex flex-col gap-10">
              {/* Group 1: Department Leadership (centered HoD card) */}
              <div id="team-leadership" className="mx-auto flex w-full max-w-[260px] flex-col items-center text-center scroll-mt-24">
                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#A1A1AA]">
                  Department Leadership
                </p>
                <div className="mt-3 w-full text-left">
                  <TeamCard3D
                    person={HOD_PROFILE}
                    roleOverride="Head of Department"
                    compactPreview
                    maxTiltDeg={3}
                    staggerIndex={0}
                  />
                </div>
              </div>

              {/* Faculty & Student Coordinator Rows */}
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-8">
                {/* Group 2: Faculty Coordinators (2 cards) */}
                <div id="team-faculty" className="flex flex-col scroll-mt-24">
                  <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#A1A1AA]">
                    Faculty Coordinators
                  </p>
                  <div className="mt-3 grid flex-1 grid-cols-2 gap-3 sm:gap-4">
                    {FACULTY_COORDINATORS.map((person, idx) => (
                      <TeamCard3D
                        key={person.id}
                        person={person}
                        roleOverride="Faculty Coordinator"
                        compactPreview
                        maxTiltDeg={3}
                        staggerIndex={idx + 1}
                      />
                    ))}
                  </div>
                </div>

                {/* Group 3: Student Coordinators (2 cards) */}
                <div id="team-students" className="flex flex-col scroll-mt-24">
                  <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#A1A1AA]">
                    Student Coordinators
                  </p>
                  <div className="mt-3 grid flex-1 grid-cols-2 gap-3 sm:gap-4">
                    {STUDENT_COORDINATORS.map((person, idx) => (
                      <TeamCard3D
                        key={person.id}
                        person={person}
                        roleOverride="Student Coordinator"
                        compactPreview
                        maxTiltDeg={3}
                        staggerIndex={idx + 3}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-[#27272A] pt-5">
              <p className="font-mono text-xs tracking-[0.06em] text-[#A1A1AA]">
                Discover our Tech, Media and Event Teams.
              </p>
            </div>
          </>
        )}

        {/* DEDICATED /team PAGE: Full jump nav + 47 verified members */}
        {isFullPage && (
          <>
            <nav
              aria-label="Team sections"
              className="mt-6 flex flex-wrap items-center gap-2 border-y border-[#27272A] py-3"
            >
              {jumpTargets.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpTo(item.id)}
                  className="border border-[#27272A] bg-[#0B0E17] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] transition-colors hover:border-[#2563FF] hover:text-[#F5F5F5] cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div id="team-leadership" className="mt-10 scroll-mt-24">
              <p className="team-heading-reveal font-mono text-[11px] uppercase tracking-[0.12em] text-[#2563FF]">
                HEAD OF THE DEPARTMENT (HoD)
              </p>
              <div className="mt-4">
                <TeamCard3D
                  person={HOD_PROFILE}
                  badgeText="HoD of CSE-AI"
                  teamAssignment="Department Leadership"
                  featuredWide
                />
              </div>
            </div>

            <div id="team-faculty" className="mt-10 scroll-mt-24 border-t border-[#27272A] pt-10">
              <p className="team-heading-reveal font-mono text-[11px] uppercase tracking-[0.12em] text-[#2563FF]">
                FACULTY COORDINATORS
              </p>
              <div className={gridClass}>
                {FACULTY_COORDINATORS.map((person, idx) => (
                  <TeamCard3D
                    key={person.id}
                    person={person}
                    badgeText="FACULTY COORDINATOR"
                    teamAssignment="Dept. of CSE (AI)"
                    staggerIndex={idx}
                  />
                ))}
              </div>
            </div>

            <div id="team-students" className="mt-10 scroll-mt-24 border-t border-[#27272A] pt-10">
              <p className="team-heading-reveal font-mono text-[11px] uppercase tracking-[0.12em] text-[#2563FF]">
                STUDENT COORDINATORS
              </p>
              <div className={gridClass}>
                {STUDENT_COORDINATORS.map((person, idx) => (
                  <TeamCard3D
                    key={person.id}
                    person={person}
                    badgeText="STUDENT COORDINATOR"
                    teamAssignment="Symposium Operations"
                    staggerIndex={idx}
                  />
                ))}
              </div>
            </div>

            {/* SECTION 4 — TECH COORDINATORS */}
            <div id="team-tech" className="mt-10 scroll-mt-24 border-t border-[#27272A] pt-10">
              <p className="team-heading-reveal font-mono text-[11px] uppercase tracking-[0.12em] text-[#2563FF]">
                TECH COORDINATORS
              </p>
              <div className={gridClass}>
                {TECH_COORDINATORS.map((person, idx) => (
                  <TeamCard3D
                    key={person.id}
                    person={person}
                    badgeText="TECH COORDINATOR"
                    teamAssignment="Tech Team"
                    staggerIndex={idx}
                  />
                ))}
              </div>
            </div>

            {/* SECTION 5 — MEDIA COORDINATORS */}
            <div id="team-media" className="mt-10 scroll-mt-24 border-t border-[#27272A] pt-10">
              <p className="team-heading-reveal font-mono text-[11px] uppercase tracking-[0.12em] text-[#2563FF]">
                MEDIA COORDINATORS
              </p>
              <div className={gridClass}>
                {MEDIA_COORDINATORS.map((person, idx) => (
                  <TeamCard3D
                    key={person.id}
                    person={person}
                    badgeText="MEDIA COORDINATOR"
                    teamAssignment="Media Team"
                    staggerIndex={idx}
                  />
                ))}
              </div>
            </div>

            {/* SECTION 6 — EVENT COORDINATORS & SUB-COORDINATORS */}
            <div id="team-events" className="mt-10 scroll-mt-24 border-t border-[#27272A] pt-10">
              <p className="team-heading-reveal font-mono text-[11px] uppercase tracking-[0.12em] text-[#2563FF]">
                EVENT COORDINATORS & SUB-COORDINATORS
              </p>

              <div className="mt-6 space-y-10">
                {EVENTS.map((ev) => {
                  const eventMembers: {
                    person: PersonProfile;
                    badge: string;
                  }[] = [
                    ...ev.facultyCoordinators.map((person) => ({
                      person,
                      badge: "FACULTY LEAD",
                    })),
                    ...ev.studentCoordinators.map((person) => ({
                      person,
                      badge: "STUDENT COORDINATOR",
                    })),
                    ...ev.subCoordinators.map((sub, sIdx) => ({
                      person: {
                        id: `${ev.slug}-sub-${sIdx}`,
                        name: sub.name,
                        role: "Sub-Coordinator",
                        department: "Dept. of CSE (AI)",
                        image: sub.image ?? null,
                        imagePosition: sub.imagePosition || "50% 12%",
                        initials: buildInitials(sub.name),
                        verification: "verified" as const,
                      },
                      badge: "SUB-COORDINATOR",
                    })),
                  ];

                  return (
                    <div key={ev.id} id={`team-${ev.slug}`} className="scroll-mt-24">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] pb-2">
                        <h3 className="font-display text-xl font-bold tracking-tight text-[#F5F5F5]">
                          {ev.shortTitle}
                        </h3>
                        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA]">
                          {eventMembers.length} MEMBERS
                        </span>
                      </div>

                      <div className={gridClass}>
                        {eventMembers.map(({ person, badge }, idx) => (
                          <TeamCard3D
                            key={`${ev.slug}-${person.id}`}
                            person={person}
                            badgeText={badge}
                            teamAssignment={ev.shortTitle}
                            staggerIndex={idx}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* SECTION 7 — WEBSITE DESIGNER */}
            <div id="team-website-designer" className="mt-10 scroll-mt-24 border-t border-[#27272A] pt-10">
              <p className="team-heading-reveal font-mono text-[11px] uppercase tracking-[0.12em] text-[#2563FF]">
                WEBSITE DESIGNER
              </p>
              <div className={gridClass}>
                {WEBSITE_DESIGNER.map((person, idx) => (
                  <TeamCard3D
                    key={person.id}
                    person={person}
                    badgeText="WEBSITE DESIGNER"
                    teamAssignment="Web Design & Engineering"
                    staggerIndex={idx}
                  />
                ))}
              </div>
            </div>

            {missingPhotoMembers.length > 0 && (
              <div className="mt-12 border border-[#27272A] bg-[#0B0E17] p-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#2563FF]">
                  PORTRAIT STATUS · {missingPhotoMembers.length} MEMBERS USING INITIALS PLACEHOLDERS
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                  Original verified portraits are displayed for department head, faculty leads, overall student coordinators, and primary event coordinators. The following verified Tech, Media, and Event Sub-Coordinators currently use initials frames until individual portraits are provided:{" "}
                  {missingPhotoMembers.map((m) => `${m.name} (${m.group})`).join(" · ")}.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
