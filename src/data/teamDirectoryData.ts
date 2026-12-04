import {
  EVENTS,
  FACULTY_COORDINATORS,
  HOD_PROFILE,
  MEDIA_COORDINATORS,
  STUDENT_COORDINATORS,
  TECH_COORDINATORS,
  WEBSITE_DESIGNER,
  type PersonProfile,
} from "./ebhignaData";

export type TeamGroupId =
  | "hod"
  | "faculty"
  | "students"
  | "events"
  | "tech"
  | "media"
  | "website-designer";

export interface TeamGroupMeta {
  id: TeamGroupId;
  orderNumber: string;
  label: string;
  shortLabel: string;
  description: string;
}

export interface UnifiedTeamMember {
  id: string;
  name: string;
  primaryRole: string;
  roles: string[];
  primaryGroupId: TeamGroupId;
  groupIds: TeamGroupId[];
  groupLabels: string[];
  eventName?: string;
  department?: string;
  image: string | null;
  imagePosition: string;
  initials: string;
  journeyIndex: number;
}

export const TEAM_GROUPS: TeamGroupMeta[] = [
  {
    id: "hod",
    orderNumber: "01",
    label: "HoD",
    shortLabel: "HoD",
    description: "Head of the Department of CSE (Artificial Intelligence).",
  },
  {
    id: "faculty",
    orderNumber: "02",
    label: "Faculty Coordinators",
    shortLabel: "Faculty",
    description: "Departmental faculty mentoring operations and schedules.",
  },
  {
    id: "students",
    orderNumber: "03",
    label: "Student Coordinators",
    shortLabel: "Students",
    description: "Lead student organizers overseeing EBHIGNA 2K27 execution.",
  },
  {
    id: "events",
    orderNumber: "04",
    label: "Event Coordinators & Sub-Coordinators",
    shortLabel: "Event Teams",
    description: "Track leads and sub-coordinators across all four signature events.",
  },
  {
    id: "tech",
    orderNumber: "05",
    label: "Tech Coordinators",
    shortLabel: "Tech",
    description: "Technical infrastructure, web, and platform coordinators.",
  },
  {
    id: "media",
    orderNumber: "06",
    label: "Media Coordinators",
    shortLabel: "Media",
    description: "Visual documentation, coverage, and creative media operations.",
  },
  {
    id: "website-designer",
    orderNumber: "07",
    label: "Website Designer",
    shortLabel: "Website Designer",
    description: "Design and front-end engineering of the EBHIGNA 2K27 website.",
  },
];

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

function normalizeNameKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function buildUnifiedCatalog(): {
  members: UnifiedTeamMember[];
  groupStartIndex: Record<TeamGroupId, number>;
} {
  const map = new Map<string, UnifiedTeamMember>();
  const orderedKeys: string[] = [];

  const register = (entry: {
    id: string;
    name: string;
    role: string;
    groupId: TeamGroupId;
    groupLabel: string;
    eventName?: string;
    department?: string;
    image: string | null;
    imagePosition?: string;
    initials?: string;
  }) => {
    const key = normalizeNameKey(entry.name);
    const existing = map.get(key);
    if (existing) {
      if (!existing.roles.includes(entry.role)) {
        existing.roles.push(entry.role);
      }
      if (!existing.groupIds.includes(entry.groupId)) {
        existing.groupIds.push(entry.groupId);
      }
      if (!existing.groupLabels.includes(entry.groupLabel)) {
        existing.groupLabels.push(entry.groupLabel);
      }
      if (!existing.image && entry.image) {
        existing.image = entry.image;
        existing.imagePosition = entry.imagePosition || "50% 12%";
      }
      if (!existing.eventName && entry.eventName) {
        existing.eventName = entry.eventName;
      }
      return;
    }

    const member: UnifiedTeamMember = {
      id: entry.id,
      name: entry.name,
      primaryRole: entry.role,
      roles: [entry.role],
      primaryGroupId: entry.groupId,
      groupIds: [entry.groupId],
      groupLabels: [entry.groupLabel],
      eventName: entry.eventName,
      department: entry.department,
      image: entry.image,
      imagePosition: entry.imagePosition || "50% 12%",
      initials: entry.initials || buildInitials(entry.name),
      journeyIndex: orderedKeys.length,
    };
    map.set(key, member);
    orderedKeys.push(key);
  };

  // 1. HoD
  register({
    id: HOD_PROFILE.id,
    name: HOD_PROFILE.name,
    role: HOD_PROFILE.role,
    groupId: "hod",
    groupLabel: "HoD",
    department: HOD_PROFILE.department,
    image: HOD_PROFILE.image,
    imagePosition: HOD_PROFILE.imagePosition,
    initials: HOD_PROFILE.initials,
  });

  // 2. Faculty coordinators
  FACULTY_COORDINATORS.forEach((m) =>
    register({
      id: m.id,
      name: m.name,
      role: m.role,
      groupId: "faculty",
      groupLabel: "Faculty Coordinators",
      department: m.department,
      image: m.image,
      imagePosition: m.imagePosition,
      initials: m.initials,
    })
  );

  // 3. Student coordinators
  STUDENT_COORDINATORS.forEach((m) =>
    register({
      id: m.id,
      name: m.name,
      role: m.role,
      groupId: "students",
      groupLabel: "Student Coordinators",
      department: "Department of CSE (AI)",
      image: m.image,
      imagePosition: m.imagePosition,
      initials: m.initials,
    })
  );

  // 4. Event coordinators and sub-coordinators, grouped by event
  EVENTS.forEach((ev) => {
    ev.facultyCoordinators.forEach((p: PersonProfile) =>
      register({
        id: `${ev.slug}-${p.id}`,
        name: p.name,
        role: `${ev.shortTitle} · Faculty Coordinator`,
        groupId: "events",
        groupLabel: ev.shortTitle,
        eventName: ev.shortTitle,
        department: p.department || "Department of CSE (AI)",
        image: p.image,
        imagePosition: p.imagePosition,
        initials: p.initials,
      })
    );
    ev.studentCoordinators.forEach((p: PersonProfile) =>
      register({
        id: `${ev.slug}-${p.id}`,
        name: p.name,
        role: `${ev.shortTitle} · Student Coordinator`,
        groupId: "events",
        groupLabel: ev.shortTitle,
        eventName: ev.shortTitle,
        department: "Department of CSE (AI)",
        image: p.image,
        imagePosition: p.imagePosition,
        initials: p.initials,
      })
    );
    ev.subCoordinators.forEach((sub, sIdx) =>
      register({
        id: `${ev.slug}-sub-${sIdx}`,
        name: sub.name,
        role: `${ev.shortTitle} · Sub-Coordinator`,
        groupId: "events",
        groupLabel: ev.shortTitle,
        eventName: ev.shortTitle,
        department: "Department of CSE (AI)",
        image: sub.image ?? null,
        imagePosition: sub.imagePosition || "50% 12%",
        initials: buildInitials(sub.name),
      })
    );
  });

  // 5. Tech coordinators
  TECH_COORDINATORS.forEach((m) =>
    register({
      id: m.id,
      name: m.name,
      role: m.role,
      groupId: "tech",
      groupLabel: "Tech Coordinators",
      department: "Department of CSE (AI)",
      image: m.image,
      imagePosition: m.imagePosition,
      initials: m.initials,
    })
  );

  // 6. Media coordinators
  MEDIA_COORDINATORS.forEach((m) =>
    register({
      id: m.id,
      name: m.name,
      role: m.role,
      groupId: "media",
      groupLabel: "Media Coordinators",
      department: "Department of CSE (AI)",
      image: m.image,
      imagePosition: m.imagePosition,
      initials: m.initials,
    })
  );

  // 7. Website Designer
  WEBSITE_DESIGNER.forEach((m) =>
    register({
      id: m.id,
      name: m.name,
      role: m.role,
      groupId: "website-designer",
      groupLabel: "Website Designer",
      department: m.department || "Department of CSE (AI)",
      image: m.image,
      imagePosition: m.imagePosition,
      initials: m.initials,
    })
  );

  const members = orderedKeys.map((k, idx) => {
    const m = map.get(k)!;
    m.journeyIndex = idx;
    return m;
  });

  const groupStartIndex = {
    hod: 0,
    faculty: 0,
    students: 0,
    events: 0,
    tech: 0,
    media: 0,
    "website-designer": 0,
  } as Record<TeamGroupId, number>;

  for (const g of TEAM_GROUPS) {
    const first = members.find((m) => m.groupIds.includes(g.id));
    groupStartIndex[g.id] = first ? first.journeyIndex : 0;
  }

  return { members, groupStartIndex };
}

const BUILT = buildUnifiedCatalog();
export const UNIFIED_TEAM_MEMBERS: UnifiedTeamMember[] = BUILT.members;
export const TEAM_GROUP_START_INDEX: Record<TeamGroupId, number> = BUILT.groupStartIndex;
export const TEAM_MISSING_PHOTOS = UNIFIED_TEAM_MEMBERS.filter((m) => !m.image);
