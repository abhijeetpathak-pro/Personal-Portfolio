import { and, asc, desc, eq, inArray, isNotNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  callEvents,
  calls,
  InsertCall,
  InsertProject,
  InsertUser,
  profile,
  projects,
  users,
  type CallStatus,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

async function db() {
  const instance = await getDb();
  if (!instance) throw new Error("Database is not available");
  return instance;
}

/* ------------------------------------------------------------------ users */

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  const conn = await db();
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};

  const textFields = ["name", "email", "loginMethod"] as const;
  for (const field of textFields) {
    const value = user[field];
    if (value === undefined) continue;
    values[field] = value ?? null;
    updateSet[field] = value ?? null;
  }

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  // Only the project owner (platform-supplied owner id) becomes admin.
  // Nobody becomes admin just by signing in first.
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (ENV.ownerOpenId && user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }

  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await conn.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const instance = await getDb();
  if (!instance) return undefined;
  const result = await instance.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

/* ---------------------------------------------------------------- profile */

export async function getProfile() {
  const conn = await db();
  const rows = await conn.select().from(profile).orderBy(asc(profile.id)).limit(1);
  return rows[0] ?? null;
}

export async function updateProfile(data: Partial<{ status: "open" | "freelance" | "closed"; statusNote: string; cvUrl: string; cvFileName: string; cvUpdatedAt: Date }>) {
  const conn = await db();
  const current = await getProfile();
  if (!current) throw new Error("Profile row is missing");
  await conn.update(profile).set(data).where(eq(profile.id, current.id));
  return getProfile();
}

/* --------------------------------------------------------------- projects */

export async function listProjects(includeHidden = false) {
  const conn = await db();
  const query = conn.select().from(projects);
  const rows = includeHidden
    ? await query.orderBy(asc(projects.sortOrder), asc(projects.id))
    : await query.where(eq(projects.visible, true)).orderBy(asc(projects.sortOrder), asc(projects.id));
  return rows;
}

export async function getProjectBySlug(slug: string) {
  const conn = await db();
  const rows = await conn.select().from(projects).where(eq(projects.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getProjectById(id: number) {
  const conn = await db();
  const rows = await conn.select().from(projects).where(eq(projects.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function createProject(data: InsertProject) {
  const conn = await db();
  const existing = await listProjects(true);
  const maxOrder = existing.reduce((m, p) => Math.max(m, p.sortOrder), 0);
  const [res] = await conn.insert(projects).values({ ...data, sortOrder: maxOrder + 1 });
  return getProjectById(Number((res as { insertId: number }).insertId));
}

export async function updateProject(id: number, data: Partial<InsertProject>) {
  const conn = await db();
  await conn.update(projects).set(data).where(eq(projects.id, id));
  return getProjectById(id);
}

export async function deleteProject(id: number) {
  const conn = await db();
  await conn.delete(projects).where(eq(projects.id, id));
}

export async function reorderProjects(orderedIds: number[]) {
  const conn = await db();
  await Promise.all(
    orderedIds.map((id, index) => conn.update(projects).set({ sortOrder: index + 1 }).where(eq(projects.id, id))),
  );
}

/* ------------------------------------------------------------------ calls */

const activeStatuses: CallStatus[] = ["requested", "confirmed", "proposed"];

/** ISO strings of slots held by active requests (their time and any proposed time). */
export async function takenSlots(exceptCallId?: number) {
  const conn = await db();
  const rows = await conn
    .select({ id: calls.id, slotStart: calls.slotStart, proposedStart: calls.proposedStart, status: calls.status })
    .from(calls)
    .where(inArray(calls.status, activeStatuses));
  const taken = new Set<string>();
  for (const r of rows) {
    if (exceptCallId && r.id === exceptCallId) continue;
    taken.add(r.slotStart.toISOString());
    if (r.proposedStart && r.status === "proposed") taken.add(r.proposedStart.toISOString());
  }
  return taken;
}

export async function createCall(data: InsertCall) {
  const conn = await db();
  const [res] = await conn.insert(calls).values(data);
  const id = Number((res as { insertId: number }).insertId);
  return getCallById(id);
}

export async function getCallById(id: number) {
  const conn = await db();
  const rows = await conn.select().from(calls).where(eq(calls.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getCallByToken(token: string) {
  const conn = await db();
  const rows = await conn.select().from(calls).where(eq(calls.token, token)).limit(1);
  return rows[0] ?? null;
}

export async function listCalls() {
  const conn = await db();
  return conn.select().from(calls).orderBy(desc(calls.createdAt)).limit(200);
}

export async function updateCall(id: number, data: Partial<InsertCall>) {
  const conn = await db();
  await conn.update(calls).set(data).where(eq(calls.id, id));
  return getCallById(id);
}

export async function addCallEvent(callId: number, type: string, actor: "visitor" | "owner", detail?: string | null, at?: Date) {
  const conn = await db();
  await conn.insert(callEvents).values({ callId, type, actor, detail: detail ?? null, ...(at ? { at } : {}) });
}

export async function listCallEvents(callId: number) {
  const conn = await db();
  return conn.select().from(callEvents).where(eq(callEvents.callId, callId)).orderBy(asc(callEvents.at), asc(callEvents.id));
}

export async function listAllCallEvents(callIds: number[]) {
  if (!callIds.length) return [];
  const conn = await db();
  return conn
    .select()
    .from(callEvents)
    .where(and(inArray(callEvents.callId, callIds), isNotNull(callEvents.at)))
    .orderBy(asc(callEvents.at), asc(callEvents.id));
}
