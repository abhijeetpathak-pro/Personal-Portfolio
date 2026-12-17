/**
 * brand.config.ts — every brand- and business-specific value for this site.
 *
 * Change things here first. Components read from this file; nothing below is typed
 * inside a component. Projects, the open-to-work status, the CV file and call requests
 * live in the database: their sample rows are in `server/seed.ts` and are edited
 * from the owner dashboard at /admin.
 */

export const brand = {
  /** Person / brand name shown in the nav, titles and the CV card. */
  name: "Priya Nair",
  shortName: "Priya",
  /** Initials used where space is tight (admin header, favicon fallback). */
  initials: "PN",

  logo: {
    /** Wordmark used in the nav. Set to null to render `name` as text instead. */
    wordmark: "/brand/logo.svg" as string | null,
    /** Square mark (favicon, admin, small places). */
    mark: "/brand/mark.svg",
    /** PNG versions of the mark for browsers that need bitmap icons. */
    markPng: "/brand/mark-192.png",
    favicon: "/brand/favicon-32.png",
    appleTouchIcon: "/brand/apple-touch-icon.png",
  },

  /** Portrait used in the hero (transparent PNG/WebP cut-out works best). */
  portrait: {
    src: "/images/priya-portrait.webp",
    alt: "Priya Nair holding a laptop, headphones around her neck",
  },

  /** Hero headline. `accent` is the word(s) painted in the accent color. */
  hero: {
    lineOne: { before: "I build ", accent: "fast,", after: "" },
    lineTwo: "reliable web apps.",
  },
  tagline: "Full-stack engineer who makes web apps fast.",
  role: "Senior full-stack engineer",
  city: "Toronto, Canada",

  /** Labels for the three open-to-work states the owner can pick in /admin. */
  statusLabels: {
    open: "Open to work",
    freelance: "Open to freelance",
    closed: "Not looking",
  },

  about: {
    heading: "Seven years of making slow things fast.",
    paragraphs: [
      "I'm a full-stack engineer who cares about the first second a person spends in your app. I've rebuilt checkouts, search and dashboards for retail, travel and finance teams, and I measure every change before and after it ships.",
      "Most comfortable in React, Node and Postgres. Happy to own a feature from the database to the last pixel, and to set up the performance budgets that keep it fast.",
    ],
  },

  /** Skills shown as tags, grouped. `tone` picks the code-highlight color. */
  skills: [
    { group: "Front end", tone: "cyan", items: ["React", "TypeScript", "Next.js", "React Native", "CSS"] },
    { group: "Back end", tone: "amber", items: ["Node", "Postgres", "Redis", "GraphQL", "tRPC"] },
    { group: "Speed & tooling", tone: "magenta", items: ["Web Vitals", "Lighthouse CI", "Turborepo", "Docker", "GitHub Actions"] },
  ] as const,

  /** Work history shown next to the CV card (also printed on the sample CV). */
  experience: [
    { years: "2024 — now", title: "Senior full-stack engineer", org: "Marlow & Pine" },
    { years: "2021 — 2024", title: "Full-stack engineer", org: "Fernway" },
    { years: "2019 — 2021", title: "Front-end developer", org: "Tallyhouse" },
  ],

  /** Project types used by the filter chips. Projects in the database use these ids. */
  projectTypes: [
    { id: "web", label: "Web apps" },
    { id: "mobile", label: "Mobile" },
    { id: "platform", label: "Platform" },
  ],

  contact: {
    email: "priya.nair@example.com",
    /** Display format and dialable format of a fictional 555 number. */
    phoneDisplay: "+1 (416) 555-0142",
    phoneDial: "+14165550142",
    /** WhatsApp number in international format without + or spaces. */
    whatsapp: "14165550142",
    linkedin: "https://www.linkedin.com/in/priya-nair-example",
    github: "https://github.com/priya-nair-example",
    /** Default video-call link the owner can paste when confirming a call. */
    meetingLink: "https://meet.example.com/priya-nair",
  },

  /** 15-minute call booking. Times are in `timeZone`; visitors see them in their own zone. */
  calls: {
    durationMinutes: 15,
    /** 1 = Monday … 7 = Sunday */
    weekdays: [1, 2, 3, 4, 5],
    times: ["10:00", "10:30", "11:30", "13:30", "14:00", "15:30", "16:30"],
    daysAhead: 12,
    /** Earliest bookable slot, in hours from now. */
    minNoticeHours: 12,
  },

  locale: "en-CA",
  timeZone: "America/Toronto",
  currency: "CAD",

  social: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/priya-nair-example" },
    { label: "GitHub", href: "https://github.com/priya-nair-example" },
  ],

  /** Theme colors become CSS variables (written into the page by the brand-html plugin in vite.config.ts). */
  theme: {
    bgFrom: "#0C3B2E",
    bgMid: "#0E4C3B",
    bgTo: "#0F5A43",
    glass: "#0B2A22",
    ink: "#EFFFF8",
    inkMuted: "#A9D3C2",
    cyan: "#35E0D0",
    amber: "#FFB547",
    magenta: "#FF4FA3",
  },
  fonts: {
    display: "Inter",
    body: "Inter",
    mono: "DM Mono",
    /** Google Fonts stylesheet loaded in client/index.html. */
    googleFontsHref:
      "https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Inter:wght@400;500;600;700;800&display=swap",
  },

  seo: {
    title: "Priya Nair — Full-stack engineer in Toronto",
    description:
      "Priya Nair builds fast, reliable web apps with React, Node and Postgres. See six projects with before-and-after results, download her one-page CV or book a 15-minute call.",
  },

  /** Default CV shipped with the template (the owner can upload a new one in /admin). */
  cv: {
    defaultUrl: "/cv/priya-nair-cv.pdf",
    defaultFileName: "Priya-Nair-CV.pdf",
  },

  /** Where database-backed sample content lives. */
  seedFile: "server/seed.ts",
} as const;

export type Brand = typeof brand;
export type ProjectTypeId = (typeof brand.projectTypes)[number]["id"];
export type StatusKey = keyof typeof brand.statusLabels;
export type Tone = "cyan" | "amber" | "magenta";

export const statusKeys = Object.keys(brand.statusLabels) as StatusKey[];

export function projectTypeLabel(id: string): string {
  return brand.projectTypes.find(t => t.id === id)?.label ?? id;
}
