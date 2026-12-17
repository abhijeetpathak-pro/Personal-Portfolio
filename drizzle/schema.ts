import {
  boolean,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Only users whose role is "admin" (the project owner) can open /admin.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/** Single-row profile: what the owner changes most often. */
export const profile = mysqlTable("profile", {
  id: int("id").autoincrement().primaryKey(),
  status: mysqlEnum("status", ["open", "freelance", "closed"]).default("open").notNull(),
  statusNote: varchar("statusNote", { length: 200 }).default("").notNull(),
  cvUrl: varchar("cvUrl", { length: 500 }).notNull(),
  cvFileName: varchar("cvFileName", { length: 200 }).notNull(),
  cvUpdatedAt: timestamp("cvUpdatedAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Profile = typeof profile.$inferSelect;

export type ProcessStep = { image: string; caption: string };
export type ResultMetric = {
  label: string;
  before: string;
  after: string;
  unit: string;
  /** "lower" when a smaller number is the better result (load time), "higher" otherwise. */
  better: "lower" | "higher";
};

export const projects = mysqlTable("projects", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  title: varchar("title", { length: 160 }).notNull(),
  /** Short label for the hero editor tab, e.g. "Checkout". */
  tabLabel: varchar("tabLabel", { length: 40 }).notNull(),
  /** One of brand.projectTypes ids. */
  type: varchar("type", { length: 40 }).notNull(),
  client: varchar("client", { length: 120 }).default("").notNull(),
  year: int("year").notNull(),
  role: varchar("role", { length: 160 }).default("").notNull(),
  /** One or two sentences: what changed and how much faster. */
  summary: text("summary").notNull(),
  background: text("background").notNull(),
  roleDetail: text("roleDetail").notNull(),
  changes: json("changes").$type<string[]>().notNull(),
  process: json("process").$type<ProcessStep[]>().notNull(),
  results: json("results").$type<ResultMetric[]>().notNull(),
  stack: json("stack").$type<string[]>().notNull(),
  coverImage: varchar("coverImage", { length: 500 }).notNull(),
  repoUrl: varchar("repoUrl", { length: 500 }).default("").notNull(),
  liveUrl: varchar("liveUrl", { length: 500 }).default("").notNull(),
  featured: boolean("featured").default(false).notNull(),
  visible: boolean("visible").default(true).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;

export const callStatuses = ["requested", "confirmed", "proposed", "declined", "cancelled"] as const;
export type CallStatus = (typeof callStatuses)[number];

/** 15-minute call requests from recruiters. `token` is the private status link. */
export const calls = mysqlTable("calls", {
  id: int("id").autoincrement().primaryKey(),
  token: varchar("token", { length: 40 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  company: varchar("company", { length: 160 }).default("").notNull(),
  hiringFor: varchar("hiringFor", { length: 160 }).default("").notNull(),
  note: text("note"),
  slotStart: timestamp("slotStart").notNull(),
  proposedStart: timestamp("proposedStart"),
  status: mysqlEnum("status", callStatuses).default("requested").notNull(),
  meetingLink: varchar("meetingLink", { length: 500 }),
  ownerMessage: text("ownerMessage"),
  visitorTimeZone: varchar("visitorTimeZone", { length: 64 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Call = typeof calls.$inferSelect;
export type InsertCall = typeof calls.$inferInsert;

export const callEvents = mysqlTable("call_events", {
  id: int("id").autoincrement().primaryKey(),
  callId: int("callId").notNull(),
  type: varchar("type", { length: 32 }).notNull(),
  actor: mysqlEnum("actor", ["visitor", "owner"]).notNull(),
  detail: text("detail"),
  at: timestamp("at").defaultNow().notNull(),
});

export type CallEvent = typeof callEvents.$inferSelect;

/** Small key/value table; holds the seed version so sample data is inserted only once. */
export const siteMeta = mysqlTable("site_meta", {
  key: varchar("key", { length: 64 }).primaryKey(),
  value: text("value").notNull(),
});
