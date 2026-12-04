export type VerificationStatus = "verified" | "pending";

export interface VerificationRecord {
  status: VerificationStatus;
  source: string;
  note?: string;
}

export interface PersonProfile {
  id: string;
  name: string;
  role: string;
  department?: string;
  rollNo?: string;
  phone?: string;
  email?: string;
  image: string | null;
  imagePosition?: string;
  initials: string;
  posterAlias?: string;
  verification: VerificationStatus;
}

export interface SubCoordinator {
  name: string;
  rollNo: string;
  image?: string | null;
  imagePosition?: string;
}

export type EventAccentKey = "clue-fusion" | "bug2gold" | "prompt-to-profit" | "apex-ai";

export interface ClueCardItem {
  number: string;
  label: string;
  hint: string;
}

export interface ClueExampleBlock {
  promptLabel: string;
  clues: ClueCardItem[];
  solution: string;
  explanation: string;
}

export interface EventItem {
  id: string;
  number: string;
  slug: EventAccentKey;
  title: string;
  shortTitle: string;
  subtitle?: string;
  heroSubtitle?: string;
  tagline: string;
  shortDescription: string;
  overview: string;
  formatLabel: string;
  accentPrimary: string;
  accentSecondary: string;
  accentTertiary?: string;
  accentGlow: string;
  posterAsset?: string;
  clueExample?: ClueExampleBlock;
  highlightPoints?: { label: string; detail: string }[];
  guidelines: string[];
  participationRules?: string[];
  evaluationRules?: string[];
  rounds?: { title: string; summary: string }[];
  dateLabel?: string;
  timeLabel?: string;
  scheduleLabel: string;
  venueLabel: string;
  awardsLabel?: string;
  coordinatorReconciliationNote?: string;
  embedHeightClass?: string;
  googleFormUrl?: string;
  googleFormEmbedUrl?: string;
  facultyCoordinators: PersonProfile[];
  studentCoordinators: PersonProfile[];
  subCoordinators: SubCoordinator[];
  verification: {
    overview: VerificationStatus;
    guidelines: VerificationStatus;
    format: VerificationStatus;
    scheduleAndVenue: VerificationStatus;
  };
}

export interface ScheduleDay {
  id: "day-1" | "day-2";
  tabLabel: string;
  fullDate: string;
  statusText: string;
  sessions: {
    time: string;
    title: string;
    eventSlug?: EventAccentKey;
    mode?: string;
  }[];
  verification: VerificationStatus;
}

export const SITE_METADATA = {
  eventName: "EBHIGNA",
  edition: "2K27",
  fullTitle: "EBHIGNA 2K27",
  university: "Pragati University",
  universityLocation: "ADB Road, Surampalem, Kakinada District, A.P. – 533437",
  department: "Department of CSE (Artificial Intelligence)",
  departmentShort: "CSE · AI",
  parentFestival: "STRIDES 2K27",
  festivalTagline: "Exploring the Technology Frontiers",
  pathubName: "PATHUB",
  pathubFullName: "Pragati Advanced Technology Hub",
  associatedCommunity: "Metaverse Club",
  datesLabel: "08–09 JAN 2027",
  datesFull: "8–9 January 2027",
  modeLabel: "HYBRID EXPERIENCE",
  modeShort: "Hybrid",
  heroHeadlineTop: "WHERE INTELLIGENCE",
  heroHeadlineBottom: "MEETS IMAGINATION.",
  heroDescription:
    "Explore ideas, discover challenges, and meet the people shaping our AI community.",
  officialEmail: "ebhigna2k27@gmail.com",
  instagramHandle: "@EBHIGNA_2K27",
  instagramUrl: "https://www.instagram.com/ebhigna_2k27",
  posterAsset: "/assets/ebhigna-poster.jpg",
  logoAsset: "/assets/ebhigna-logo.png",
  verificationNotes: {
    mode: {
      status: "pending",
      source: "User draft poster brief vs ebhigna2027.vercel.app",
      note: "Draft brief specifies Hybrid; reference demo site and poster banner show Online Mode. Confirm final delivery format.",
    } satisfies VerificationRecord,
    scheduleTimings: {
      status: "pending",
      source: "ebhigna2027.vercel.app",
      note: "Exact session timings and venue/platform links are not yet published.",
    } satisfies VerificationRecord,
    apexAiSecondPortrait: {
      status: "pending",
      source: "ebhigna2027.vercel.app",
      note: "Portrait for Md. Masthan Ahmed (/apexaic2.png) returned HTTP 404 on the reference site.",
    } satisfies VerificationRecord,
  },
} as const;

export const ABOUT_CONTENT = {
  sectionLabel: "02 / THE DEPARTMENT & COMMUNITY",
  headingTop: "IDEAS MEET",
  headingBottom: "INTELLIGENCE.",
  lead: "EBHIGNA 2K27 is the AI-focused departmental symposium hosted by the Department of CSE (Artificial Intelligence) at Pragati University as part of STRIDES 2K27.",
  body: "Designed as a two-day gathering for analytical thinking, software craft, prompt creativity, and applied machine intelligence, EBHIGNA brings together students, faculty mentors, and campus technology communities.",
  communities: [
    {
      name: "PATHUB",
      fullName: "Pragati Advanced Technology Hub",
      role: "Institutional technical hub presenting the STRIDES 2K27 symposium series across engineering departments.",
      verification: "verified" as VerificationStatus,
    },
    {
      name: "Metaverse Club",
      fullName: "Pragati University · Metaverse Club",
      role: "Associated student technology community supporting EBHIGNA 2K27 within the Department of CSE (AI).",
      verification: "verified" as VerificationStatus,
    },
  ],
};

export interface HighlightPanel {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  accent: "blue" | "violet" | "cyan" | "gold";
  span: "wide" | "compact";
  graphicType: "nodes" | "calendar" | "hybrid" | "community";
}

export const HIGHLIGHT_PANELS: HighlightPanel[] = [
  {
    id: "four-challenges",
    eyebrow: "CURATED TRACKS",
    title: "Four Distinct Challenges",
    description:
      "Pattern deduction, three-stage debugging, sustainable AI ideation, and a machine intelligence project showcase.",
    accent: "blue",
    span: "wide",
    graphicType: "nodes",
  },
  {
    id: "two-days",
    eyebrow: "SYMPOSIUM WINDOW",
    title: "08–09 January 2027",
    description:
      "Two focused days of departmental events curated under STRIDES 2K27.",
    accent: "gold",
    span: "compact",
    graphicType: "calendar",
  },
  {
    id: "hybrid-mode",
    eyebrow: "PARTICIPATION FORMAT",
    title: "Hybrid Experience",
    description:
      "Planned to bring together campus energy and accessible digital participation. Specific round formats announced per event.",
    accent: "violet",
    span: "compact",
    graphicType: "hybrid",
  },
  {
    id: "ai-community",
    eyebrow: "DEPARTMENT OF CSE (AI)",
    title: "Faculty, PATHUB & Metaverse Club",
    description:
      "Guided by department leadership and student coordinators across tech, media, and event operations.",
    accent: "cyan",
    span: "wide",
    graphicType: "community",
  },
];

export const HOD_PROFILE: PersonProfile = {
  id: "hod-viveka",
  name: "Mrs. K. Lakshmi Viveka",
  role: "Associate Professor & Head of the Department",
  department: "Department of CSE (Artificial Intelligence)",
  image: "/assets/hod.jpg",
  imagePosition: "50% 10%",
  initials: "LV",
  verification: "verified",
};

export const FACULTY_COORDINATORS: PersonProfile[] = [
  {
    id: "fac-kc",
    name: "Mr. P. Krishna Chaitanya",
    role: "Faculty Coordinator · Assistant Professor",
    department: "Dept. of CSE (AI)",
    image: "/assets/kc.jpg",
    imagePosition: "50% 6%",
    initials: "KC",
    verification: "verified",
  },
  {
    id: "fac-tejasvi",
    name: "Mrs. T. Tejasvi",
    role: "Faculty Coordinator · Assistant Professor",
    department: "Dept. of CSE (AI)",
    image: "/assets/tejasvi.jpg",
    imagePosition: "50% 8%",
    initials: "TT",
    verification: "verified",
  },
];

export const STUDENT_COORDINATORS: PersonProfile[] = [
  {
    id: "stu-varshini",
    name: "Chikkam Santhoshi Varshini",
    role: "Student Coordinator",
    rollNo: "24A31A43D8",
    phone: "7288848831",
    image: "/assets/varshini.jpg",
    imagePosition: "50% 10%",
    initials: "SV",
    verification: "verified",
  },
  {
    id: "stu-rk",
    name: "O. Rama Krishna",
    role: "Student Coordinator",
    rollNo: "24A31A4356",
    phone: "6281757647",
    image: "/assets/rk.jpg",
    imagePosition: "50% 6%",
    initials: "RK",
    verification: "verified",
  },
];

export const TECH_COORDINATORS: PersonProfile[] = [
  {
    id: "tech-ganesh",
    name: "Joga Poorna Venkata Sai Ganesh",
    role: "Tech Coordinator",
    rollNo: "24A31A43A6",
    image: null,
    initials: "JG",
    verification: "verified",
  },
  {
    id: "tech-viswanadh",
    name: "Ruttala Kasi Viswanadh",
    role: "Tech Coordinator",
    rollNo: "24A31A43C4",
    image: null,
    initials: "RV",
    verification: "verified",
  },
  {
    id: "tech-manognya",
    name: "K. Durga Manognya",
    role: "Tech Coordinator",
    rollNo: "24A31A4377",
    image: "/assets/team/24A31A4377-manognya.jpg",
    imagePosition: "50% 12%",
    initials: "KM",
    verification: "verified",
  },
];

export const MEDIA_COORDINATORS: PersonProfile[] = [
  {
    id: "media-aravind",
    name: "Kondeti Purna Aravind Gowd",
    role: "Media Coordinator",
    rollNo: "24A31A43H1",
    image: null,
    initials: "KA",
    verification: "verified",
  },
  {
    id: "media-hishanth",
    name: "Gubbala Hishanth Kumar",
    role: "Media Coordinator",
    rollNo: "25A35A4317",
    image: null,
    initials: "GH",
    verification: "verified",
  },
  {
    id: "media-praveen",
    name: "Praveen Ram Veer",
    role: "Media Coordinator",
    rollNo: "24A31A43B9",
    image: null,
    initials: "PV",
    verification: "verified",
  },
  {
    id: "media-nookaraju",
    name: "Rai Nooka Raju",
    role: "Media Coordinator",
    rollNo: "24A31A43C1",
    image: "/assets/team/24A31A43C1-nookaraju.jpg",
    imagePosition: "50% 12%",
    initials: "RN",
    verification: "verified",
  },
  {
    id: "media-joshika",
    name: "V. Joshika Akshaya Lakshmi Chaitanya",
    role: "Media Coordinator",
    rollNo: "24A31A4331",
    image: null,
    initials: "VJ",
    verification: "verified",
  },
  {
    id: "media-venkat",
    name: "N. A. Venkat",
    role: "Media Coordinator",
    rollNo: "24A31A43B4",
    image: null,
    initials: "NV",
    verification: "verified",
  },
];

export const WEBSITE_DESIGNER: PersonProfile[] = [
  {
    id: "website-designer-praveen",
    name: "Ch. Praveen",
    role: "Website Designer",
    department: "Department of CSE (Artificial Intelligence)",
    rollNo: "24A32A43G8",
    image: "/assets/team/24A32A43G8-ch-praveen.jpg",
    imagePosition: "50% 14%",
    initials: "CP",
    verification: "verified",
  },
];

export const LEADERSHIP_MEMBERS: PersonProfile[] = [
  {
    id: "hod-viveka",
    name: "Mrs. K. Lakshmi Viveka",
    role: "Associate Professor & Head of the Department",
    department: "Department of CSE (Artificial Intelligence)",
    image: "/assets/hod.jpg",
    imagePosition: "50% 16%",
    initials: "LV",
    verification: "verified",
  },
];

export interface PastGalleryPhoto {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  editionLabel: string;
  alt: string;
  objectPosition: string;
}

const GALLERY_ENTRIES: { code: string; file: string }[] = [
  { code: "DSC6055", file: "_dsc6055.jpg" },
  { code: "DSC6071", file: "_dsc6071.jpg" },
  { code: "DSC6136", file: "_dsc6136.jpg" },
  { code: "DSC6172", file: "_dsc6172.jpg" },
  { code: "DSC6176", file: "_dsc6176.jpg" },
  { code: "DSC6181", file: "_dsc6181.jpg" },
  { code: "DSC6185", file: "_dsc6185.jpg" },
  { code: "DSC6187", file: "_dsc6187.jpg" },
  { code: "DSC6192", file: "_dsc6192.jpg" },
  { code: "DSC6216", file: "_dsc6216.jpg" },
  { code: "DSC6229", file: "_dsc6229.jpg" },
  { code: "DSC6247", file: "_dsc6247.jpg" },
  { code: "DSC6257", file: "_dsc6257.jpg" },
  { code: "DSC6264", file: "_dsc6264.jpg" },
  { code: "DSC6266", file: "_dsc6266.jpg" },
  { code: "DSC6371", file: "_dsc6371.jpg" },
  { code: "DSC6373", file: "_dsc6373.jpg" },
  { code: "DSC6380", file: "_dsc6380.jpg" },
  { code: "DSC6435", file: "_dsc6435.jpg" },
  { code: "DSC6443", file: "_dsc6443.jpg" },
  { code: "DSC6508", file: "_dsc6508.jpg" },
  { code: "DSC6510", file: "_dsc6510.jpg" },
  { code: "DSC01135", file: "dsc01135.jpg" },
  { code: "DSC01237", file: "dsc01237.jpg" },
  { code: "DSC01267", file: "dsc01267.jpg" },
  { code: "DSC01320", file: "dsc01320.jpg" },
  { code: "DSC01321", file: "dsc01321.jpg" },
  { code: "DSC01343", file: "dsc01343.jpg" },
  { code: "DSC01390", file: "dsc01390.jpg" },
  { code: "DSC01399", file: "dsc01399.jpg" },
  { code: "DSC01417", file: "dsc01417.jpg" },
];

export const PAST_GALLERY_PHOTOS: PastGalleryPhoto[] = GALLERY_ENTRIES.map(({ code, file }, idx) => ({
  id: `past-${code.toLowerCase()}`,
  src: `/assets/gallery/${file}`,
  title: `STRIDES Archive · Frame ${String(idx + 1).padStart(2, "0")}`,
  subtitle: `Past-Edition Memories (${code})`,
  editionLabel: "Past-Edition Memories · Not 2027 Event Photos",
  alt: `Past-edition STRIDES and EBHIGNA symposium moment — frame ${idx + 1} (${code})`,
  objectPosition: "50% 26%",
}));

export const FEST_LEADERSHIP = [
  {
    role: "Head of Department",
    name: "Mrs. K. Lakshmi Viveka",
    title: "Associate Professor & Head of the Department, CSE (AI)",
  },
];

export const EVENTS: EventItem[] = [
  {
    id: "clue-fusion",
    number: "01",
    slug: "clue-fusion",
    title: "CLUE FUSION",
    shortTitle: "CLUE FUSION",
    heroSubtitle: "Think • Connect • Solve",
    tagline: "Think • Connect • Solve",
    shortDescription:
      "Four related words or clues are given. Find the single concept that connects them all!",
    overview:
      "Four related words or clues are given. Find the single concept that connects them all!",
    formatLabel: "On-Campus",
    accentPrimary: "#2563FF",
    accentSecondary: "#8B5CF6",
    accentTertiary: "#60A5FA",
    accentGlow: "rgba(37, 99, 255, 0.2)",
    posterAsset: "/assets/posters/clue-fusion-poster.webp",
    embedHeightClass: "h-[2280px] sm:h-[2100px] md:h-[2040px]",
    clueExample: {
      promptLabel: "How a Clue Fusion round works — link four clues to one concept:",
      clues: [
        {
          number: "01",
          label: "Neural Network",
          hint: "Interconnected computing units modeled after neurons",
        },
        {
          number: "02",
          label: "Recurrent Network",
          hint: "Architecture processing sequences with internal memory",
        },
        {
          number: "03",
          label: "Layers",
          hint: "Stacked input, hidden, and output feature stages",
        },
        {
          number: "04",
          label: "Connections",
          hint: "Weighted pathways refined through representation learning",
        },
      ],
      solution: "Deep Learning",
      explanation:
        "All four clues point to multi-layered neural architectures that learn representations from data.",
    },
    guidelines: [
      "Participants must identify the common concept connecting four given clues.",
      "Each question consists of four related words or hints.",
      "Think logically and identify the hidden connection.",
      "Participants must answer within the given time limit.",
      "Each correct answer earns points.",
      "The participant with the highest score will be declared the winner.",
    ],
    participationRules: [
      "Each question presents four related words or clues.",
      "Think logically and identify the single concept connecting all four clues.",
      "Submit your answer within the allotted round time limit.",
    ],
    evaluationRules: [
      "Each correct unifying answer earns points.",
      "The participant with the highest score is declared the winner.",
    ],
    dateLabel: "8 January 2027",
    timeLabel: "10:00 AM IST",
    scheduleLabel: "8 January 2027 · 10:00 AM IST",
    venueLabel: "Tech Block",
    awardsLabel: "Exciting cash prizes",
    googleFormUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSfNB7imm784ygYJyDbeqTUWUy4gNgKEDkMU18jghXg9Drv1BQ/viewform",
    googleFormEmbedUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSfNB7imm784ygYJyDbeqTUWUy4gNgKEDkMU18jghXg9Drv1BQ/viewform?embedded=true",
    facultyCoordinators: [
      {
        id: "cf-fac-jagadeesh",
        name: "Mr. T. Jagadeesh",
        role: "Event Faculty Coordinator · Assistant Professor",
        department: "Department of CSE (AI)",
        image: "/assets/jagadeesh.jpg",
        imagePosition: "50% 15%",
        initials: "TJ",
        verification: "verified",
      },
    ],
    studentCoordinators: [
      {
        id: "cf-stu-loukya",
        name: "Amara Sri Loukya",
        posterAlias: "Listed on poster as A. Sri Loukya",
        role: "Event Student Coordinator",
        department: "Department of CSE (AI)",
        rollNo: "24A31A4367",
        image: "/assets/cluefusion-c1.jpg",
        imagePosition: "50% 12%",
        initials: "AL",
        verification: "verified",
      },
      {
        id: "cf-stu-priyanka",
        name: "Sesetti Hima Priyanka",
        posterAlias: "Listed on poster as S. Hima Priyanka",
        role: "Event Student Coordinator",
        department: "Department of CSE (AI)",
        rollNo: "24A31A4394",
        image: "/assets/cluefusion-c2.jpg",
        imagePosition: "50% 12%",
        initials: "SP",
        verification: "verified",
      },
    ],
    subCoordinators: [
      {
        name: "Asritha Mani Narlajarla",
        rollNo: "24A31A43F3",
        image: "/assets/team/24A31A43F3-asritha.png",
        imagePosition: "50% 12%",
      },
      {
        name: "M. Venkata Pardhu",
        rollNo: "24A31A43H6",
        image: "/assets/team/24A31A43H6-pardhu.jpg",
        imagePosition: "50% 14%",
      },
      {
        name: "Padamavathi Sana",
        rollNo: "24A31A4326",
        image: "/assets/team/24A31A4326-padmavathi.png",
        imagePosition: "50% 12%",
      },
      {
        name: "R. V. Manikanta",
        rollNo: "24A31A43J3",
        image: "/assets/team/24A31A43J3-manikanta.webp",
        imagePosition: "50% 14%",
      },
      {
        name: "K. Niharika",
        rollNo: "24A31A43E6",
        image: "/assets/team/24A31A43E6-niharika.jpg",
        imagePosition: "50% 12%",
      },
    ],
    verification: {
      overview: "verified",
      guidelines: "verified",
      format: "verified",
      scheduleAndVenue: "verified",
    },
  },
  {
    id: "bug2gold",
    number: "02",
    slug: "bug2gold",
    title: "BUG 2 GOLD",
    shortTitle: "BUG 2 GOLD",
    heroSubtitle: "Debug Your Way to Glory",
    tagline: "Debug Your Way to Glory",
    shortDescription:
      "Three progressive coding stages testing debugging precision, clue-driven problem solving, and reverse coding.",
    overview:
      "BUG 2 GOLD is a three-round coding challenge testing debugging speed, logical deduction, and reverse engineering—from locating faults in broken code to rebuilding working programs from output alone.",
    formatLabel: "On-Campus",
    accentPrimary: "#8B5CF6",
    accentSecondary: "#EAB308",
    accentTertiary: "#C084FC",
    accentGlow: "rgba(139, 92, 246, 0.22)",
    posterAsset: "/assets/posters/bug2gold-poster.webp",
    embedHeightClass: "h-[1980px] sm:h-[1800px] md:h-[1740px]",
    rounds: [
      {
        title: "Round 1 — ERRATIX",
        summary: "Find and fix the bugs.",
      },
      {
        title: "Round 2 — CODE CLASH",
        summary: "Reveal the clue and solve it.",
      },
      {
        title: "Round 3 — REVERSE CODING",
        summary: "See the output and write the code.",
      },
    ],
    guidelines: [
      "Participants must compete in three challenging rounds.",
      "Participants must follow the specified programming language requirements.",
      "Correctness, logic, accuracy, and completion time will be considered.",
      "Participants must complete each round within the given time limit.",
    ],
    participationRules: [
      "Compete across all three progressive stages: ERRATIX, CODE CLASH, and REVERSE CODING.",
      "Follow the specified programming language requirements for each round.",
      "Complete and submit each round within the given time limit.",
    ],
    evaluationRules: [
      "Submissions are evaluated on correctness, logic, accuracy, and completion time.",
    ],
    dateLabel: "8 January 2027",
    timeLabel: "10:00 AM IST",
    scheduleLabel: "8 January 2027 · 10:00 AM IST",
    venueLabel: "AI Lab – F1 / F2",
    awardsLabel: "Exciting cash prizes",
    googleFormUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSdtulc_Ip5ESpn9oJn-obgBK2r-90wOlJTLVTZRW3PUH5nryQ/viewform",
    googleFormEmbedUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSdtulc_Ip5ESpn9oJn-obgBK2r-90wOlJTLVTZRW3PUH5nryQ/viewform?embedded=true",
    facultyCoordinators: [
      {
        id: "bg-fac-dharma",
        name: "Mrs. K. Dharma Ratnam",
        role: "Event Faculty Coordinator · Assistant Professor",
        department: "Department of CSE (AI)",
        image: "/assets/dharma.jpg",
        imagePosition: "50% 15%",
        initials: "KD",
        verification: "verified",
      },
    ],
    studentCoordinators: [
      {
        id: "bg-stu-kavya",
        name: "P. Sri Kavya",
        posterAlias: "Listed on poster as P. Srikavya",
        role: "Event Student Coordinator",
        department: "Department of CSE (AI)",
        rollNo: "25A25A4315",
        image: "/assets/bug2gold-c2.jpg",
        imagePosition: "50% 12%",
        initials: "PK",
        verification: "verified",
      },
      {
        id: "bg-stu-manju",
        name: "A. Manju Sri",
        role: "Event Student Coordinator",
        department: "Department of CSE (AI)",
        rollNo: "24A31A43D3",
        image: "/assets/bug2gold-c1.jpg",
        imagePosition: "50% 12%",
        initials: "AM",
        verification: "verified",
      },
    ],
    subCoordinators: [
      {
        name: "T. S. S. Lahari",
        rollNo: "24A31A4327",
        image: "/assets/team/24A31A4327-lahari.jpg",
        imagePosition: "50% 12%",
      },
      { name: "K. L. V. G. Harini", rollNo: "24A31A4316" },
      {
        name: "Padala Navyasri",
        rollNo: "24A31A43F4",
        image: "/assets/team/24A31A43F4-navyasri.jpg",
        imagePosition: "50% 12%",
      },
      { name: "Kunapureddi Pavani", rollNo: "25A35A4314" },
      { name: "Bhuvana Sree Megham", rollNo: "24A31A43F0" },
      { name: "Ishana Shikalgar", rollNo: "24A31A43E2" },
    ],
    verification: {
      overview: "verified",
      guidelines: "verified",
      format: "verified",
      scheduleAndVenue: "verified",
    },
  },
  {
    id: "prompt-to-profit",
    number: "03",
    slug: "prompt-to-profit",
    title: "PROMPT TO PROFIT",
    shortTitle: "PROMPT TO PROFIT",
    heroSubtitle: "Turn Waste into Worth with AI!",
    tagline: "Turn Waste into Worth with AI!",
    shortDescription:
      "Use AI to turn e-waste and plastic waste into creative, useful, and valuable products.",
    overview:
      "Use AI to turn e-waste and plastic waste into creative, useful, and valuable products! Participants take e-waste or plastic waste challenges and design practical, sustainable solutions supported by AI-generated visuals and explanation.",
    formatLabel: "On-Campus",
    accentPrimary: "#10B981",
    accentSecondary: "#14B8A6",
    accentTertiary: "#34D399",
    accentGlow: "rgba(16, 185, 129, 0.2)",
    posterAsset: "/assets/posters/prompt-to-profit-poster.webp",
    embedHeightClass: "h-[2180px] sm:h-[1940px] md:h-[1860px]",
    highlightPoints: [
      {
        label: "E-Waste Transformation",
        detail: "Repurpose discarded electronics into practical, functional concepts with AI.",
      },
      {
        label: "Plastic Upcycling",
        detail: "Turn everyday plastic waste into creative, sustainable, high-value products.",
      },
      {
        label: "AI Concept Visuals",
        detail: "Generate product visuals and explain how AI shaped your design workflow.",
      },
    ],
    guidelines: [
      "Participants will receive an e-waste or plastic waste material as a challenge.",
      "Use AI tools to generate an innovative, sustainable product idea.",
      "The proposed solution must demonstrate creativity and practical usefulness.",
      "Participants must showcase their idea with AI-generated visuals or a presentation.",
      "Explain how AI contributed to transforming the waste material.",
      "Originality, innovation, sustainability, and presentation will be evaluated.",
    ],
    participationRules: [
      "Take an assigned e-waste or plastic waste material challenge.",
      "Use AI tools to transform the waste item into a creative, useful, and sustainable product concept.",
      "Present the product concept using AI-generated visuals or a concise presentation.",
      "Explain clearly how AI contributed to designing and refining the solution.",
    ],
    evaluationRules: [
      "Entries are evaluated on originality, innovation, practical usefulness, and sustainability.",
      "Clarity of AI workflow explanation and overall presentation quality are judged.",
    ],
    dateLabel: "8 January 2027",
    timeLabel: "10:00 AM IST",
    scheduleLabel: "8 January 2027 · 10:00 AM IST",
    venueLabel: "Tech Block",
    coordinatorReconciliationNote:
      "Existing department records list Jyoshni Juthuka; the supplied event poster prints J. Joshni Kyathi Lekha. Preserved verified record with poster note.",
    googleFormUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSd33-V-OvwY0xmjrQnStVAmWDQhvNfqx2bsB2WMMkHbOn-haw/viewform",
    googleFormEmbedUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSd33-V-OvwY0xmjrQnStVAmWDQhvNfqx2bsB2WMMkHbOn-haw/viewform?embedded=true",
    facultyCoordinators: [
      {
        id: "pp-fac-ramesh",
        name: "Mr. D. Ramesh",
        role: "Event Faculty Coordinator · Assistant Professor",
        department: "Department of CSE (AI)",
        image: "/assets/ramesh.jpg",
        imagePosition: "50% 24%",
        initials: "DR",
        verification: "verified",
      },
    ],
    studentCoordinators: [
      {
        id: "pp-stu-harshitha",
        name: "Penkey Reena Harshitha",
        posterAlias: "Listed on poster as P. Reena Harshitha",
        role: "Event Student Coordinator",
        department: "Department of CSE (AI)",
        rollNo: "24A31A4387",
        image: "/assets/prompttoprofit-c1.jpg",
        imagePosition: "50% 12%",
        initials: "PH",
        verification: "verified",
      },
      {
        id: "pp-stu-jyoshni",
        name: "Jyoshni Juthuka",
        posterAlias: "Poster variant: J. Joshni Kyathi Lekha (needs reconciliation)",
        role: "Event Student Coordinator",
        department: "Department of CSE (AI)",
        rollNo: "24A31A4313",
        image: "/assets/prompttoprofit-c2.jpg",
        imagePosition: "50% 12%",
        initials: "JJ",
        verification: "verified",
      },
    ],
    subCoordinators: [
      { name: "M. Chandrakumar", rollNo: "24A31A43B3" },
      {
        name: "Dasari Geethika",
        rollNo: "24A31A4306",
        image: "/assets/team/24A31A4306-geethika-dasari.jpg",
        imagePosition: "50% 12%",
      },
      {
        name: "K. Rajyalakshmi",
        rollNo: "24A31A4380",
        image: "/assets/team/24A31A4380-rajyalakshmi.png",
        imagePosition: "50% 12%",
      },
      {
        name: "M. Abhirami",
        rollNo: "24A31A4319",
        image: "/assets/team/24A31A4319-abhirami.png",
        imagePosition: "50% 12%",
      },
      {
        name: "Jetti Mehar Ramya Srinidhi",
        rollNo: "24A31A4376",
        image: "/assets/team/24A31A4376-srinidhi.png",
        imagePosition: "50% 12%",
      },
    ],
    verification: {
      overview: "verified",
      guidelines: "verified",
      format: "verified",
      scheduleAndVenue: "verified",
    },
  },
  {
    id: "apex-ai",
    number: "04",
    slug: "apex-ai",
    title: "APEX AI",
    shortTitle: "APEX AI",
    subtitle: "The Machine Mind Gallery",
    heroSubtitle: "The Machine Mind Gallery",
    tagline: "The Machine Mind Gallery",
    shortDescription:
      "Showcasing Artificial Intelligence through innovative projects, interactive demonstrations, and real-world solutions.",
    overview:
      "Showcasing the power of Artificial Intelligence through innovative projects, interactive demonstrations, and real-world solutions.",
    formatLabel: "On-Campus",
    accentPrimary: "#06B6D4",
    accentSecondary: "#EAB308",
    accentTertiary: "#14B8A6",
    accentGlow: "rgba(6, 182, 212, 0.2)",
    posterAsset: "/assets/posters/apex-ai-poster.webp",
    embedHeightClass: "h-[3780px] sm:h-[3500px] md:h-[3380px]",
    highlightPoints: [
      {
        label: "Showcase AI Projects",
        detail: "Present original software, hardware, or hybrid AI builds solving real-world problems.",
      },
      {
        label: "Demonstrate AI Models",
        detail: "Run live interactive demonstrations explaining models, tools, and engineering choices.",
      },
    ],
    guidelines: [
      "Participants must present an AI-based project or working prototype.",
      "Projects should demonstrate innovation and real-world applicability.",
      "Participants must explain the problem statement and proposed solution.",
      "A live demonstration of the project should be provided wherever possible.",
      "Participants must explain the technologies, tools, and AI models used.",
      "Projects will be evaluated based on innovation, technical implementation, practical impact, and presentation.",
      "Participants must be prepared to answer questions from evaluators.",
    ],
    participationRules: [
      "Present an original AI-based project, prototype, or working model.",
      "Provide a live interactive demonstration wherever possible.",
      "Walk evaluators through the problem statement, proposed solution, and AI tools or models used.",
      "Be prepared to answer technical questions during the showcase.",
    ],
    evaluationRules: [
      "Projects are evaluated on innovation, technical implementation, real-world applicability, and practical impact.",
      "Clarity of explanation and live demonstration delivery contribute to final standings.",
    ],
    dateLabel: "9 January 2027",
    timeLabel: "10:00 AM IST",
    scheduleLabel: "9 January 2027 · 10:00 AM IST",
    venueLabel: "Tech Block",
    awardsLabel: "Exciting cash prizes",
    googleFormUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSe-BL12rIyJ-w1XqfXGRvbNfU83_1l6VMRj7rdkKkZTjN_fHg/viewform",
    googleFormEmbedUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSe-BL12rIyJ-w1XqfXGRvbNfU83_1l6VMRj7rdkKkZTjN_fHg/viewform?embedded=true",
    facultyCoordinators: [
      {
        id: "aa-fac-srinivas",
        name: "Mr. B. Srinivas Rao",
        role: "Event Faculty Coordinator · Assistant Professor",
        department: "Department of CSE (AI)",
        image: "/assets/srinivas.jpg",
        imagePosition: "50% 15%",
        initials: "BS",
        verification: "verified",
      },
    ],
    studentCoordinators: [
      {
        id: "aa-stu-deepika",
        name: "Rayudu Kala Naga Deepika",
        posterAlias: "Listed on poster as R.K.N. Deepika",
        role: "Event Student Coordinator",
        department: "Department of CSE (AI)",
        rollNo: "24A31A4325",
        image: "/assets/apexai-c1.jpg",
        imagePosition: "50% 12%",
        initials: "RD",
        verification: "verified",
      },
      {
        id: "aa-stu-masthan",
        name: "Md. Masthan Ahmed",
        posterAlias: "Listed on poster as Mohammad Masthan Ahmed",
        role: "Event Student Coordinator",
        department: "Department of CSE (AI)",
        rollNo: "24A31A43H7",
        image: "/assets/apexai-c2.png",
        imagePosition: "50% 15%",
        initials: "MA",
        verification: "verified",
      },
    ],
    subCoordinators: [
      {
        name: "Kotha S. V. M. Sri Mourya",
        rollNo: "24A31A43H3",
        image: "/assets/team/24A31A43H3-mourya.png",
        imagePosition: "50% 14%",
      },
      {
        name: "Nageswari Vasireddy",
        rollNo: "24A31A4330",
        image: "/assets/team/24A31A4330-nageswari.png",
        imagePosition: "50% 12%",
      },
      { name: "Dasari Eesha Sri", rollNo: "24A31A4373" },
      {
        name: "Dudala Younis",
        rollNo: "24A31A4307",
        image: "/assets/team/24A31A4307-younis.jpg",
        imagePosition: "50% 12%",
      },
      { name: "G. Prathyusha", rollNo: "24A31A4374" },
    ],
    verification: {
      overview: "verified",
      guidelines: "verified",
      format: "verified",
      scheduleAndVenue: "verified",
    },
  },
];

export const SCHEDULE_DAYS: ScheduleDay[] = [
  {
    id: "day-1",
    tabLabel: "08 JAN",
    fullDate: "Friday, 08 January 2027",
    statusText: "Detailed schedule will be announced soon.",
    sessions: [],
    verification: "pending",
  },
  {
    id: "day-2",
    tabLabel: "09 JAN",
    fullDate: "Saturday, 09 January 2027",
    statusText: "Detailed schedule will be announced soon.",
    sessions: [],
    verification: "pending",
  },
];

export function getEventBySlug(slug?: string): EventItem | undefined {
  return EVENTS.find((ev) => ev.slug === slug);
}
