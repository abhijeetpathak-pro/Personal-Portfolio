/**
 * Runs once at server start: applies checked-in migrations, then inserts the sample
 * content from seed.ts if it has never been inserted (tracked in site_meta).
 * Later edits made in /admin are never overwritten.
 */
import path from "node:path";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/mysql2/migrator";
import { callEvents, calls, profile, projects, siteMeta } from "../drizzle/schema";
import { getDb } from "./db";
import { buildSeedCalls, SEED_VERSION, seedProfile, seedProjects } from "./seed";

export async function bootstrapDatabase() {
  const db = await getDb();
  if (!db) {
    console.warn("[Bootstrap] DATABASE_URL missing; skipping migrations and seed");
    return;
  }

  try {
    await migrate(db, { migrationsFolder: path.resolve(process.cwd(), "drizzle") });
  } catch (error) {
    console.error("[Bootstrap] Migration failed:", error instanceof Error ? error.message : error);
    return;
  }

  try {
    const done = await db.select().from(siteMeta).where(eq(siteMeta.key, "seed_version")).limit(1);
    if (done.length) return;

    const existingProfile = await db.select({ id: profile.id }).from(profile).limit(1);
    if (!existingProfile.length) {
      await db.insert(profile).values(seedProfile);
    }

    const existingProjects = await db.select({ id: projects.id }).from(projects).limit(1);
    if (!existingProjects.length) {
      await db.insert(projects).values(seedProjects);
    }

    const existingCalls = await db.select({ id: calls.id }).from(calls).limit(1);
    if (!existingCalls.length) {
      const now = Date.now();
      for (const c of buildSeedCalls()) {
        const { events, ...row } = c;
        const [res] = await db.insert(calls).values(row);
        const callId = Number((res as unknown as { insertId: number }).insertId);
        for (const e of events) {
          await db.insert(callEvents).values({
            callId,
            type: e.type,
            actor: e.actor,
            detail: e.detail,
            at: new Date(now - e.hoursAgo * 3600_000),
          });
        }
      }
    }

    await db.insert(siteMeta).values({ key: "seed_version", value: SEED_VERSION });
    console.log("[Bootstrap] Sample content inserted");
  } catch (error) {
    console.error("[Bootstrap] Seed failed:", error instanceof Error ? error.message : error);
  }
}
