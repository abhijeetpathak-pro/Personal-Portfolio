/**
 * Sample content inserted once, the first time the server starts with an empty database.
 * Everything here is fictional. Edit or clear it from /admin, or change this file before
 * the first start. The seed only runs when `site_meta.seed_version` is missing.
 */
import { nanoid } from "nanoid";
import { brand } from "../shared/brand.config";
import { buildSlotDays } from "../shared/slots";
import type { InsertProject } from "../drizzle/schema";

export const SEED_VERSION = "1";

export const seedProfile = {
  status: "open" as const,
  statusNote: "Looking for a senior full-stack role, remote or in Toronto, from January 2027.",
  cvUrl: brand.cv.defaultUrl,
  cvFileName: brand.cv.defaultFileName,
};

const img = (slug: string, part: string) => `/work/${slug}-${part}.webp`;

export const seedProjects: InsertProject[] = [
  {
    slug: "marlow-checkout",
    title: "Marlow & Pine checkout",
    tabLabel: "Checkout",
    type: "web",
    client: "Marlow & Pine",
    year: 2026,
    role: "Lead front-end engineer",
    summary:
      "Rebuilt the checkout as server-rendered, streamed pages and cut the JavaScript by two thirds. Load time went from 2.4s to 0.6s.",
    background:
      "Marlow & Pine's checkout shipped one 412 KB bundle before it could show the order summary. On mid-range Android phones the page took 2.4 seconds to become usable, and one in five shoppers left before the payment step.",
    roleDetail:
      "I led the rebuild with two engineers and a designer. I set the performance budget, moved rendering to the server and owned the payment form from the API to the last pixel.",
    changes: [
      "Server-rendered the order summary and streamed the payment step",
      "Moved address autocomplete into a chunk that loads on focus",
      "Cached tax and shipping quotes in Postgres for ten minutes",
      "Added a 150 KB JavaScript budget that fails the build in CI",
    ],
    process: [
      { image: img("marlow-checkout", "1"), caption: "Request waterfall on a mid-range phone, before and after the rebuild." },
      { image: img("marlow-checkout", "2"), caption: "JavaScript shipped per route against the new 150 KB budget." },
    ],
    results: [
      { label: "Load time", before: "2.4", after: "0.6", unit: "s", better: "lower" },
      { label: "JavaScript shipped", before: "412", after: "138", unit: "KB", better: "lower" },
      { label: "Checkout conversion", before: "3.1", after: "4.0", unit: "%", better: "higher" },
    ],
    stack: ["React", "Node", "Postgres"],
    coverImage: img("marlow-checkout", "cover"),
    repoUrl: "https://github.com/priya-nair-example/marlow-checkout",
    liveUrl: "https://shop.marlowpine.example/checkout",
    featured: true,
    visible: true,
    sortOrder: 1,
  },
  {
    slug: "fernway-search",
    title: "Fernway trip search",
    tabLabel: "Search",
    type: "web",
    client: "Fernway",
    year: 2025,
    role: "Full-stack engineer",
    summary:
      "Moved cabin search to a Postgres trigram index with an edge cache in front. Results now show in 220ms instead of 1,800ms.",
    background:
      "Fernway lists 38,000 cabins and lake houses. Search ran a LIKE scan on every keystroke, so the slowest five percent of searches took almost two seconds and the database sat at 78% CPU on weekends.",
    roleDetail:
      "I owned search end to end: the query, the API and the results page. I worked with one data engineer on the index and with support to collect the searches that returned nothing.",
    changes: [
      "Replaced LIKE scans with a trigram index and ranked matches",
      "Put an edge cache in front of the twenty most common searches",
      "Added typo-tolerant matching for place names",
      "Debounced the search box and cancelled stale requests",
    ],
    process: [
      { image: img("fernway-search", "1"), caption: "Query path before and after: edge cache plus trigram index." },
      { image: img("fernway-search", "2"), caption: "Cache hit rate and p95 search time over launch week." },
    ],
    results: [
      { label: "p95 search time", before: "1,800", after: "220", unit: "ms", better: "lower" },
      { label: "Searches with no results", before: "14", after: "5", unit: "%", better: "lower" },
      { label: "Database CPU", before: "78", after: "31", unit: "%", better: "lower" },
    ],
    stack: ["TypeScript", "Postgres", "Redis"],
    coverImage: img("fernway-search", "cover"),
    repoUrl: "https://github.com/priya-nair-example/fernway-search",
    liveUrl: "",
    featured: true,
    visible: true,
    sortOrder: 2,
  },
  {
    slug: "tallyhouse-dashboard",
    title: "Tallyhouse revenue dashboard",
    tabLabel: "Dashboard",
    type: "web",
    client: "Tallyhouse",
    year: 2025,
    role: "Senior front-end engineer",
    summary:
      "Moved the number crunching into a web worker and virtualized a 50,000-row table. The dashboard renders in 0.9s, down from 3.8s.",
    background:
      "Tallyhouse customers open the revenue dashboard every morning. Large accounts waited almost four seconds for a frozen screen while the browser summed 50,000 invoices on the main thread.",
    roleDetail:
      "I profiled the page, proposed the worker split and shipped it behind a flag to ten customers first. I also wrote the table component the team still uses.",
    changes: [
      "Moved aggregation into a web worker with transferable arrays",
      "Rendered only the visible rows of the invoice table",
      "Drew charts from pre-binned data instead of raw invoices",
      "Shipped behind a feature flag and compared both versions for two weeks",
    ],
    process: [
      { image: img("tallyhouse-dashboard", "1"), caption: "Main thread before and after moving aggregation into a worker." },
      { image: img("tallyhouse-dashboard", "2"), caption: "Only the visible rows of the 50,000-row table are in the page." },
    ],
    results: [
      { label: "First render", before: "3.8", after: "0.9", unit: "s", better: "lower" },
      { label: "Memory use", before: "610", after: "190", unit: "MB", better: "lower" },
      { label: "Input delay", before: "340", after: "60", unit: "ms", better: "lower" },
    ],
    stack: ["React", "Web Workers", "D3"],
    coverImage: img("tallyhouse-dashboard", "cover"),
    repoUrl: "https://github.com/priya-nair-example/virtual-table",
    liveUrl: "",
    featured: true,
    visible: true,
    sortOrder: 3,
  },
  {
    slug: "pocketclinic-app",
    title: "PocketClinic patient app",
    tabLabel: "Clinic app",
    type: "mobile",
    client: "PocketClinic",
    year: 2024,
    role: "Mobile engineer",
    summary:
      "Deferred start-up work and cached appointments on the phone. Cold start dropped from 4.1s to 1.6s and the app now works offline.",
    background:
      "PocketClinic patients open the app in waiting rooms with poor signal. The app loaded everything before the first screen and crashed when the network dropped mid-sync.",
    roleDetail:
      "I was one of two mobile engineers. I owned start-up performance and the offline sync, and set up crash reporting with the release checklist.",
    changes: [
      "Showed cached appointments from SQLite before the network answered",
      "Deferred analytics and fonts until after the first screen",
      "Queued check-ins offline and retried them on reconnect",
      "Cut unused native modules from the build",
    ],
    process: [
      { image: img("pocketclinic-app", "1"), caption: "Start-up timeline before and after deferring work." },
      { image: img("pocketclinic-app", "2"), caption: "Offline-first sync between the phone, SQLite and the API." },
    ],
    results: [
      { label: "Cold start", before: "4.1", after: "1.6", unit: "s", better: "lower" },
      { label: "Crash-free sessions", before: "97.2", after: "99.6", unit: "%", better: "higher" },
      { label: "App size", before: "48", after: "31", unit: "MB", better: "lower" },
    ],
    stack: ["React Native", "Expo", "SQLite"],
    coverImage: img("pocketclinic-app", "cover"),
    repoUrl: "https://github.com/priya-nair-example/offline-sync",
    liveUrl: "",
    featured: false,
    visible: true,
    sortOrder: 4,
  },
  {
    slug: "northbeam-ci",
    title: "Northbeam build pipeline",
    tabLabel: "CI",
    type: "platform",
    client: "Northbeam",
    year: 2024,
    role: "Platform engineer",
    summary:
      "Split one 14-minute CI job into cached, parallel steps. Pull requests now get a green check in 3 minutes.",
    background:
      "Northbeam's design-system monorepo ran every check in one serial job. Forty engineers waited fourteen minutes per push, and flaky tests were re-run nineteen times a week.",
    roleDetail:
      "I volunteered for a two-week fix that became a quarter-long project. I designed the pipeline graph, set up the remote cache and tracked flaky tests to zero owners left.",
    changes: [
      "Split the job into install, lint, typecheck, four test shards and build",
      "Added a remote build cache keyed by package hash",
      "Ran only the packages a pull request touches",
      "Quarantined flaky tests and assigned each one an owner",
    ],
    process: [
      { image: img("northbeam-ci", "1"), caption: "Pipeline graph: one serial job before, parallel cached steps after." },
      { image: img("northbeam-ci", "2"), caption: "Build time for thirty pull requests around the switch." },
    ],
    results: [
      { label: "CI time", before: "14", after: "3", unit: "min", better: "lower" },
      { label: "Cache hit rate", before: "0", after: "82", unit: "%", better: "higher" },
      { label: "Flaky re-runs per week", before: "19", after: "2", unit: "", better: "lower" },
    ],
    stack: ["Turborepo", "GitHub Actions", "Docker"],
    coverImage: img("northbeam-ci", "cover"),
    repoUrl: "https://github.com/priya-nair-example/northbeam-ci",
    liveUrl: "",
    featured: false,
    visible: true,
    sortOrder: 5,
  },
  {
    slug: "quietqueue",
    title: "quietqueue",
    tabLabel: "quietqueue",
    type: "platform",
    client: "Open source",
    year: 2023,
    role: "Author and maintainer",
    summary:
      "An open-source job queue that runs on the Postgres you already have. Claiming jobs in batches took it from 900 to 4,200 jobs a second.",
    background:
      "Small teams kept adding Redis only to send emails in the background. I wanted a queue that lives in the database they already run, without giving up speed.",
    roleDetail:
      "I wrote the library, the docs and the benchmark suite, and I review every pull request. It is used in production by a few small teams I've worked with.",
    changes: [
      "Claimed jobs in batches with FOR UPDATE SKIP LOCKED",
      "Used LISTEN/NOTIFY so idle workers wake up at once",
      "Added retries with backoff and a dead-letter table",
      "Published a repeatable benchmark that runs in CI",
    ],
    process: [
      { image: img("quietqueue", "1"), caption: "Workers claim batches of jobs without blocking each other." },
      { image: img("quietqueue", "2"), caption: "Jobs per second and median latency by batch size." },
    ],
    results: [
      { label: "Throughput", before: "900", after: "4,200", unit: "jobs/s", better: "higher" },
      { label: "Median job latency", before: "45", after: "12", unit: "ms", better: "lower" },
    ],
    stack: ["Node", "Postgres", "TypeScript"],
    coverImage: img("quietqueue", "cover"),
    repoUrl: "https://github.com/priya-nair-example/quietqueue",
    liveUrl: "",
    featured: false,
    visible: true,
    sortOrder: 6,
  },
];

type SeedCall = {
  token: string;
  name: string;
  email: string;
  company: string;
  hiringFor: string;
  note: string;
  status: "requested" | "confirmed" | "proposed";
  slotStart: Date;
  proposedStart: Date | null;
  meetingLink: string | null;
  ownerMessage: string | null;
  visitorTimeZone: string;
  events: { type: string; actor: "visitor" | "owner"; detail: string | null; hoursAgo: number }[];
};

/** Three sample call requests, placed on the next open slots so they look current. */
export function buildSeedCalls(now = new Date()): SeedCall[] {
  const days = buildSlotDays(now);
  const pick = (day: number, slot: number) => {
    const d = days[Math.min(day, days.length - 1)];
    return new Date(d.slots[Math.min(slot, d.slots.length - 1)]);
  };
  return [
    {
      token: nanoid(24),
      name: "Hannah Okafor",
      email: "hannah.okafor@example.com",
      company: "Brightlane Labs",
      hiringFor: "Senior front-end engineer",
      note: "Loved the checkout case study. Could we talk about our product team's performance work?",
      status: "requested",
      slotStart: pick(1, 1),
      proposedStart: null,
      meetingLink: null,
      ownerMessage: null,
      visitorTimeZone: "America/New_York",
      events: [{ type: "requested", actor: "visitor", detail: null, hoursAgo: 3 }],
    },
    {
      token: nanoid(24),
      name: "Mateo Silva",
      email: "mateo.silva@example.com",
      company: "Quillstack",
      hiringFor: "Full-stack engineer (Node, Postgres)",
      note: "Quick intro call before our first interview round.",
      status: "confirmed",
      slotStart: pick(2, 3),
      proposedStart: null,
      meetingLink: brand.contact.meetingLink,
      ownerMessage: "Thanks Mateo, talk soon.",
      visitorTimeZone: "America/Toronto",
      events: [
        { type: "requested", actor: "visitor", detail: null, hoursAgo: 30 },
        { type: "confirmed", actor: "owner", detail: "Thanks Mateo, talk soon.", hoursAgo: 26 },
      ],
    },
    {
      token: nanoid(24),
      name: "Elif Demir",
      email: "elif.demir@example.com",
      company: "Orchard Row",
      hiringFor: "Staff engineer, web platform",
      note: "We're rebuilding our storefront and would like to hear how you set performance budgets.",
      status: "proposed",
      slotStart: pick(3, 0),
      proposedStart: pick(4, 2),
      meetingLink: null,
      ownerMessage: "I'm in a workshop that morning. Would this time work instead?",
      visitorTimeZone: "Europe/London",
      events: [
        { type: "requested", actor: "visitor", detail: null, hoursAgo: 20 },
        { type: "proposed", actor: "owner", detail: "I'm in a workshop that morning. Would this time work instead?", hoursAgo: 18 },
      ],
    },
  ];
}
