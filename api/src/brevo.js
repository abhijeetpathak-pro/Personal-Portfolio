import { z } from "zod";

const emailSchema = z.string().trim().email();
const SEND_URL = "https://api.brevo.com/v3/smtp/email";
const REQUEST_TIMEOUT_MS = 10000;

function configurationError() {
  const error = new Error("Brevo email API is not configured yet.");
  error.code = "EMAIL_NOT_CONFIGURED";
  return error;
}

export function createBrevoSender(env, fetchImpl = globalThis.fetch) {
  return async contact => {
    const apiKey = String(env.BREVO_API_KEY ?? "").trim();
    const sender = String(env.BREVO_FROM_EMAIL ?? "").trim();
    const senderName = String(env.BREVO_FROM_NAME ?? "Abhijeet Pathak").trim();
    const recipient = String(env.CONTACT_TO_EMAIL ?? "").trim();

    if (!apiKey || !sender || !recipient) {
      if (env.NODE_ENV !== "production") {
        console.info("[contact preview] Brevo API is not configured; this test submission was not emailed.");
        return "preview";
      }
      throw configurationError();
    }

    if (!emailSchema.safeParse(sender).success || !emailSchema.safeParse(recipient).success) {
      throw configurationError();
    }

    const textContent = [
      `Name: ${contact.name}`,
      `Email: ${contact.email}`,
      contact.company ? `Company: ${contact.company}` : "",
      `Subject: ${contact.subject}`,
      "",
      contact.message,
    ].filter(Boolean).join("\n");

    const response = await fetchImpl(SEND_URL, {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: { name: senderName, email: sender },
        to: [{ email: recipient }],
        replyTo: { email: contact.email, name: contact.name },
        subject: `[Portfolio contact] ${contact.subject}`,
        textContent,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`Brevo API send failed (HTTP ${response.status}).`);
    }

    return "email";
  };
}
