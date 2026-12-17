import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import nodemailer from "nodemailer";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  company: z.string().trim().max(120).optional().default(""),
  subject: z.string().trim().min(3).max(140),
  message: z.string().trim().min(10).max(4000),
  website: z.string().max(200).optional().default(""),
});

const allowedOriginsFrom = env => new Set(
  String(env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map(origin => origin.trim().replace(/\/$/, ""))
    .filter(Boolean),
);

function createDefaultSender(env) {
  return async contact => {
    const host = env.SMTP_HOST?.trim();
    const user = env.SMTP_USER?.trim();
    const pass = env.SMTP_PASS;
    const from = env.SMTP_FROM?.trim();
    const to = env.CONTACT_TO_EMAIL?.trim();
    const port = Number(env.SMTP_PORT || 587);

    if (!host || !user || !pass || !from || !to || !Number.isInteger(port)) {
      if (env.NODE_ENV !== "production") {
        console.info("[contact preview] SMTP is not configured; this test submission was not emailed.");
        return "preview";
      }
      const error = new Error("Email delivery is not configured yet.");
      error.code = "EMAIL_NOT_CONFIGURED";
      throw error;
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: String(env.SMTP_SECURE).toLowerCase() === "true" || port === 465,
      auth: { user, pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

    await transporter.sendMail({
      from,
      to,
      replyTo: contact.email,
      subject: `[Portfolio contact] ${contact.subject}`,
      text: [
        `Name: ${contact.name}`,
        `Email: ${contact.email}`,
        contact.company ? `Company: ${contact.company}` : "",
        `Subject: ${contact.subject}`,
        "",
        contact.message,
      ].filter(Boolean).join("\n"),
    });
    return "email";
  };
}

export function createApp({ env = process.env, sendEmail = createDefaultSender(env) } = {}) {
  const app = express();
  const allowedOrigins = allowedOriginsFrom(env);

  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(cors({
    origin(origin, callback) {
      if (!origin || env.NODE_ENV !== "production" || allowedOrigins.has(origin.replace(/\/$/, ""))) {
        callback(null, true);
      } else {
        callback(new Error("Origin is not allowed."));
      }
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
    maxAge: 600,
  }));
  app.use(express.json({ limit: "12kb" }));

  app.get("/healthz", (_req, res) => res.status(200).json({ ok: true, service: "portfolio-contact-api" }));

  app.post("/api/contact", rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 6,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Too many messages in a short time. Please wait and try again." },
  }), async (req, res, next) => {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Please check the form fields and try again." });
    }

    const contact = parsed.data;
    // Honeypot: acknowledge quietly but never email automated submissions.
    if (contact.website.trim()) return res.status(202).json({ ok: true, delivery: "filtered" });

    try {
      const delivery = await sendEmail(contact);
      return res.status(202).json({ ok: true, delivery });
    } catch (error) {
      if (error?.code === "EMAIL_NOT_CONFIGURED") {
        return res.status(503).json({ error: "Contact email is not configured yet. Please email directly for now." });
      }
      console.error("[contact] Delivery failed:", error instanceof Error ? error.message : "unknown error");
      return res.status(502).json({ error: "Email delivery failed. Please try again or email directly." });
    }
  });

  app.use((error, _req, res, _next) => {
    if (error?.message === "Origin is not allowed.") {
      return res.status(403).json({ error: "This website origin is not allowed to use the contact API." });
    }
    if (error?.type === "entity.too.large") {
      return res.status(413).json({ error: "The request is too large." });
    }
    if (error instanceof SyntaxError && "body" in error) {
      return res.status(400).json({ error: "Request body must be valid JSON." });
    }
    console.error("[api] Request failed:", error instanceof Error ? error.message : "unknown error");
    return res.status(500).json({ error: "The request could not be completed." });
  });

  return app;
}
