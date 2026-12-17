import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import { brand } from "../shared/brand.config";
import { buildSlotDays, formatSlot, isValidSlot } from "../shared/slots";
import type { Call, Project } from "../drizzle/schema";
import { getSessionCookieOptions } from "./_core/cookies";
import { notifyOwner } from "./_core/notification";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { storagePut } from "./storage";

/* ---------------------------------------------------------------- helpers */

async function safeNotify(title: string, content: string) {
  try {
    await notifyOwner({ title: title.slice(0, 1200), content: content.slice(0, 20000) });
  } catch (error) {
    console.warn("[Notify] skipped:", error instanceof Error ? error.message : error);
  }
}

const ownerTime = (d: Date) => formatSlot(d, { timeZone: brand.timeZone, withZone: true });

function publicProject(p: Project) {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    tabLabel: p.tabLabel,
    type: p.type,
    client: p.client,
    year: p.year,
    role: p.role,
    summary: p.summary,
    background: p.background,
    roleDetail: p.roleDetail,
    changes: p.changes ?? [],
    process: p.process ?? [],
    results: p.results ?? [],
    stack: p.stack ?? [],
    coverImage: p.coverImage,
    repoUrl: p.repoUrl,
    liveUrl: p.liveUrl,
    featured: p.featured,
  };
}

function publicCall(c: Call) {
  return {
    token: c.token,
    name: c.name,
    company: c.company,
    hiringFor: c.hiringFor,
    note: c.note,
    status: c.status,
    slotStart: c.slotStart.toISOString(),
    proposedStart: c.proposedStart ? c.proposedStart.toISOString() : null,
    meetingLink: c.status === "confirmed" ? c.meetingLink : null,
    ownerMessage: c.ownerMessage,
    createdAt: c.createdAt.toISOString(),
  };
}

async function availableSlots(exceptCallId?: number) {
  const taken = await db.takenSlots(exceptCallId);
  return buildSlotDays()
    .flatMap(d => d.slots)
    .filter(s => !taken.has(s));
}

async function assertSlotFree(slot: string, exceptCallId?: number) {
  if (!isValidSlot(slot)) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "That time is no longer available. Please pick another one." });
  }
  const taken = await db.takenSlots(exceptCallId);
  if (taken.has(new Date(slot).toISOString())) {
    throw new TRPCError({ code: "CONFLICT", message: "Someone just booked that time. Please pick another one." });
  }
}

async function callOrThrow(token: string) {
  const call = await db.getCallByToken(token);
  if (!call) throw new TRPCError({ code: "NOT_FOUND", message: "Call not found" });
  return call;
}

const httpUrl = z
  .string()
  .trim()
  .max(500)
  .refine(v => v === "" || /^https?:\/\//i.test(v), "Use a full link starting with https://");

const imagePath = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(v => v.startsWith("/") || /^https?:\/\//i.test(v), "Upload an image or paste a full link");

const projectInput = z.object({
  id: z.number().int().optional(),
  title: z.string().trim().min(2).max(160),
  tabLabel: z.string().trim().min(1).max(40),
  type: z.enum(brand.projectTypes.map(t => t.id) as [string, ...string[]]),
  client: z.string().trim().max(120).default(""),
  year: z.number().int().min(1990).max(2100),
  role: z.string().trim().max(160).default(""),
  summary: z.string().trim().min(10).max(600),
  background: z.string().trim().max(3000).default(""),
  roleDetail: z.string().trim().max(3000).default(""),
  changes: z.array(z.string().trim().min(1).max(300)).max(12).default([]),
  process: z.array(z.object({ image: imagePath, caption: z.string().trim().max(300) })).max(8).default([]),
  results: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        before: z.string().trim().min(1).max(20),
        after: z.string().trim().min(1).max(20),
        unit: z.string().trim().max(12),
        better: z.enum(["lower", "higher"]),
      }),
    )
    .min(1)
    .max(6),
  stack: z.array(z.string().trim().min(1).max(40)).max(10).default([]),
  coverImage: imagePath,
  repoUrl: httpUrl.default(""),
  liveUrl: httpUrl.default(""),
  featured: z.boolean().default(false),
  visible: z.boolean().default(true),
});

function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/[\s_]+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 80) || "project"
  );
}

async function uniqueSlug(base: string, exceptId?: number) {
  let slug = base;
  for (let i = 2; i < 50; i++) {
    const found = await db.getProjectBySlug(slug);
    if (!found || found.id === exceptId) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${nanoid(6).toLowerCase()}`;
}

function decodeBase64(data: string) {
  const clean = data.includes(",") ? data.slice(data.indexOf(",") + 1) : data;
  return Buffer.from(clean, "base64");
}

/* ----------------------------------------------------------------- router */

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  portfolio: router({
    home: publicProcedure.query(async () => {
      const [prof, list] = await Promise.all([db.getProfile(), db.listProjects(false)]);
      return {
        profile: prof
          ? {
              status: prof.status,
              statusNote: prof.statusNote,
              cvUrl: prof.cvUrl,
              cvFileName: prof.cvFileName,
              cvUpdatedAt: prof.cvUpdatedAt.toISOString(),
            }
          : null,
        projects: list.map(publicProject),
      };
    }),
    project: publicProcedure.input(z.object({ slug: z.string().min(1).max(120) })).query(async ({ input }) => {
      const list = await db.listProjects(false);
      const index = list.findIndex(p => p.slug === input.slug);
      if (index === -1) throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      const next = list.length > 1 ? list[(index + 1) % list.length] : null;
      const prof = await db.getProfile();
      return {
        project: publicProject(list[index]),
        next: next ? { slug: next.slug, title: next.title, coverImage: next.coverImage, summary: next.summary } : null,
        cvUrl: prof?.cvUrl ?? brand.cv.defaultUrl,
        cvFileName: prof?.cvFileName ?? brand.cv.defaultFileName,
        status: prof?.status ?? "open",
      };
    }),
  }),

  calls: router({
    slots: publicProcedure
      .input(z.object({ token: z.string().max(40).optional() }).optional())
      .query(async ({ input }) => {
        let exceptId: number | undefined;
        if (input?.token) {
          const call = await db.getCallByToken(input.token);
          exceptId = call?.id;
        }
        return { slots: await availableSlots(exceptId) };
      }),

    request: publicProcedure
      .input(
        z.object({
          name: z.string().trim().min(2, "Please add your name").max(120),
          email: z.string().trim().email("Please add a valid email").max(320),
          company: z.string().trim().max(160).default(""),
          hiringFor: z.string().trim().max(160).default(""),
          note: z.string().trim().max(1000).default(""),
          slot: z.string().datetime(),
          timeZone: z.string().max(64).optional(),
        }),
      )
      .mutation(async ({ input }) => {
        await assertSlotFree(input.slot);
        const call = await db.createCall({
          token: nanoid(24),
          name: input.name,
          email: input.email,
          company: input.company,
          hiringFor: input.hiringFor,
          note: input.note || null,
          slotStart: new Date(input.slot),
          status: "requested",
          visitorTimeZone: input.timeZone ?? null,
        });
        if (!call) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Could not save the request" });
        await db.addCallEvent(call.id, "requested", "visitor");
        await safeNotify(
          `New call request: ${call.name}${call.company ? ` (${call.company})` : ""}`,
          [
            `${call.name} <${call.email}> asked for a ${brand.calls.durationMinutes}-minute call.`,
            `Time: ${ownerTime(call.slotStart)}`,
            call.hiringFor ? `Hiring for: ${call.hiringFor}` : "",
            call.note ? `Note: ${call.note}` : "",
            "Confirm, propose another time or decline in /admin.",
          ]
            .filter(Boolean)
            .join("\n"),
        );
        return { token: call.token };
      }),

    byToken: publicProcedure.input(z.object({ token: z.string().min(10).max(40) })).query(async ({ input }) => {
      const call = await callOrThrow(input.token);
      const events = await db.listCallEvents(call.id);
      return {
        call: publicCall(call),
        events: events.map(e => ({ id: e.id, type: e.type, actor: e.actor, detail: e.detail, at: e.at.toISOString() })),
      };
    }),

    cancel: publicProcedure.input(z.object({ token: z.string().min(10).max(40) })).mutation(async ({ input }) => {
      const call = await callOrThrow(input.token);
      if (call.status === "cancelled" || call.status === "declined") return { ok: true };
      await db.updateCall(call.id, { status: "cancelled" });
      await db.addCallEvent(call.id, "cancelled", "visitor");
      await safeNotify(`Call cancelled: ${call.name}`, `${call.name} cancelled the call set for ${ownerTime(call.slotStart)}.`);
      return { ok: true };
    }),

    reschedule: publicProcedure
      .input(z.object({ token: z.string().min(10).max(40), slot: z.string().datetime() }))
      .mutation(async ({ input }) => {
        const call = await callOrThrow(input.token);
        if (call.status === "cancelled" || call.status === "declined") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "This call is closed. Book a new one instead." });
        }
        await assertSlotFree(input.slot, call.id);
        const slotStart = new Date(input.slot);
        await db.updateCall(call.id, { slotStart, proposedStart: null, status: "requested", meetingLink: null });
        await db.addCallEvent(call.id, "rescheduled", "visitor", slotStart.toISOString());
        await safeNotify(
          `Call time changed: ${call.name}`,
          `${call.name} moved the call to ${ownerTime(slotStart)}. Confirm it in /admin.`,
        );
        return { ok: true };
      }),

    acceptProposal: publicProcedure.input(z.object({ token: z.string().min(10).max(40) })).mutation(async ({ input }) => {
      const call = await callOrThrow(input.token);
      if (call.status !== "proposed" || !call.proposedStart) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "There is no new time to accept." });
      }
      await db.updateCall(call.id, {
        slotStart: call.proposedStart,
        proposedStart: null,
        status: "confirmed",
        meetingLink: call.meetingLink || brand.contact.meetingLink,
      });
      await db.addCallEvent(call.id, "accepted", "visitor", call.proposedStart.toISOString());
      await safeNotify(`New time accepted: ${call.name}`, `${call.name} accepted ${ownerTime(call.proposedStart)}. The call is confirmed.`);
      return { ok: true };
    }),
  }),

  admin: router({
    overview: adminProcedure.query(async () => {
      const [prof, list, callList] = await Promise.all([db.getProfile(), db.listProjects(true), db.listCalls()]);
      const events = await db.listAllCallEvents(callList.map(c => c.id));
      return {
        profile: prof
          ? { ...prof, cvUpdatedAt: prof.cvUpdatedAt.toISOString(), updatedAt: prof.updatedAt.toISOString() }
          : null,
        projects: list.map(p => ({ ...publicProject(p), visible: p.visible, sortOrder: p.sortOrder })),
        calls: callList.map(c => ({
          id: c.id,
          ...publicCall(c),
          email: c.email,
          meetingLink: c.meetingLink,
          visitorTimeZone: c.visitorTimeZone,
          events: events
            .filter(e => e.callId === c.id)
            .map(e => ({ id: e.id, type: e.type, actor: e.actor, detail: e.detail, at: e.at.toISOString() })),
        })),
      };
    }),

    setStatus: adminProcedure
      .input(z.object({ status: z.enum(["open", "freelance", "closed"]), statusNote: z.string().trim().max(200) }))
      .mutation(async ({ input }) => {
        await db.updateProfile(input);
        return { ok: true };
      }),

    uploadCv: adminProcedure
      .input(z.object({ fileName: z.string().trim().min(1).max(200), base64: z.string().min(10) }))
      .mutation(async ({ input }) => {
        const bytes = decodeBase64(input.base64);
        if (bytes.length > 8 * 1024 * 1024) throw new TRPCError({ code: "BAD_REQUEST", message: "Keep the PDF under 8 MB" });
        if (bytes.subarray(0, 4).toString() !== "%PDF") throw new TRPCError({ code: "BAD_REQUEST", message: "Upload a PDF file" });
        const safeName = input.fileName.replace(/[^\w.-]+/g, "-").replace(/-+/g, "-");
        const { url } = await storagePut(`cv/${safeName.endsWith(".pdf") ? safeName : `${safeName}.pdf`}`, bytes, "application/pdf");
        await db.updateProfile({ cvUrl: url, cvFileName: safeName, cvUpdatedAt: new Date() });
        return { url };
      }),

    resetCv: adminProcedure.mutation(async () => {
      await db.updateProfile({ cvUrl: brand.cv.defaultUrl, cvFileName: brand.cv.defaultFileName, cvUpdatedAt: new Date() });
      return { ok: true };
    }),

    uploadImage: adminProcedure
      .input(
        z.object({
          fileName: z.string().trim().min(1).max(200),
          contentType: z.enum(["image/png", "image/jpeg", "image/webp", "image/gif"]),
          base64: z.string().min(10),
        }),
      )
      .mutation(async ({ input }) => {
        const bytes = decodeBase64(input.base64);
        if (bytes.length > 10 * 1024 * 1024) throw new TRPCError({ code: "BAD_REQUEST", message: "Keep images under 10 MB" });
        const safeName = input.fileName.replace(/[^\w.-]+/g, "-");
        const { url } = await storagePut(`work/${safeName}`, bytes, input.contentType);
        return { url };
      }),

    saveProject: adminProcedure.input(projectInput).mutation(async ({ input }) => {
      const { id, ...data } = input;
      if (id) {
        const existing = await db.getProjectById(id);
        if (!existing) throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
        const updated = await db.updateProject(id, data);
        return { id, slug: updated?.slug ?? existing.slug };
      }
      const slug = await uniqueSlug(slugify(data.title));
      const created = await db.createProject({ ...data, slug });
      return { id: created?.id ?? 0, slug };
    }),

    deleteProject: adminProcedure.input(z.object({ id: z.number().int() })).mutation(async ({ input }) => {
      await db.deleteProject(input.id);
      return { ok: true };
    }),

    reorderProjects: adminProcedure.input(z.object({ ids: z.array(z.number().int()).max(100) })).mutation(async ({ input }) => {
      await db.reorderProjects(input.ids);
      return { ok: true };
    }),

    toggleProject: adminProcedure
      .input(z.object({ id: z.number().int(), visible: z.boolean().optional(), featured: z.boolean().optional() }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateProject(id, data);
        return { ok: true };
      }),

    confirmCall: adminProcedure
      .input(z.object({ id: z.number().int(), meetingLink: httpUrl, message: z.string().trim().max(500).default("") }))
      .mutation(async ({ input }) => {
        const call = await db.getCallById(input.id);
        if (!call) throw new TRPCError({ code: "NOT_FOUND", message: "Call not found" });
        await db.updateCall(call.id, {
          status: "confirmed",
          meetingLink: input.meetingLink || brand.contact.meetingLink,
          ownerMessage: input.message || null,
          proposedStart: null,
        });
        await db.addCallEvent(call.id, "confirmed", "owner", input.message || null);
        return { ok: true };
      }),

    proposeCall: adminProcedure
      .input(z.object({ id: z.number().int(), slot: z.string().datetime(), message: z.string().trim().max(500).default("") }))
      .mutation(async ({ input }) => {
        const call = await db.getCallById(input.id);
        if (!call) throw new TRPCError({ code: "NOT_FOUND", message: "Call not found" });
        await assertSlotFree(input.slot, call.id);
        await db.updateCall(call.id, {
          status: "proposed",
          proposedStart: new Date(input.slot),
          ownerMessage: input.message || null,
        });
        await db.addCallEvent(call.id, "proposed", "owner", input.message || null);
        return { ok: true };
      }),

    declineCall: adminProcedure
      .input(z.object({ id: z.number().int(), message: z.string().trim().max(500).default("") }))
      .mutation(async ({ input }) => {
        const call = await db.getCallById(input.id);
        if (!call) throw new TRPCError({ code: "NOT_FOUND", message: "Call not found" });
        await db.updateCall(call.id, { status: "declined", ownerMessage: input.message || null, proposedStart: null });
        await db.addCallEvent(call.id, "declined", "owner", input.message || null);
        return { ok: true };
      }),

    slots: adminProcedure.input(z.object({ id: z.number().int() })).query(async ({ input }) => {
      return { slots: await availableSlots(input.id) };
    }),
  }),
});

export type AppRouter = typeof appRouter;
