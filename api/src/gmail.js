import { z } from "zod";

const emailSchema = z.string().trim().email();
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SEND_URL = "https://gmail.googleapis.com/gmail/v1/users/me/messages/send";
const REQUEST_TIMEOUT_MS = 10000;

function configurationError() {
  const error = new Error("Gmail API is not configured yet.");
  error.code = "EMAIL_NOT_CONFIGURED";
  return error;
}

function encodeHeader(value) {
  const chunks = [];
  let chunk = "";
  let byteLength = 0;

  for (const character of String(value)) {
    const characterBytes = Buffer.byteLength(character, "utf8");
    if (chunk && byteLength + characterBytes > 42) {
      chunks.push(chunk);
      chunk = "";
      byteLength = 0;
    }
    chunk += character;
    byteLength += characterBytes;
  }
  if (chunk) chunks.push(chunk);

  return chunks
    .map(part => `=?UTF-8?B?${Buffer.from(part, "utf8").toString("base64")}?=`)
    .join("\r\n ");
}

function wrapBase64(value) {
  return value.match(/.{1,76}/g)?.join("\r\n") ?? "";
}

function makeRawMessage({ sender, recipient, contact }) {
  const subject = encodeHeader(`[Portfolio contact] ${contact.subject}`);
  const fromName = encodeHeader("Abhijeet Pathak");
  const body = [
    `Name: ${contact.name}`,
    `Email: ${contact.email}`,
    contact.company ? `Company: ${contact.company}` : "",
    `Subject: ${contact.subject}`,
    "",
    contact.message,
  ].filter(Boolean).join("\n");

  const mime = [
    `From: ${fromName} <${sender}>`,
    `To: ${recipient}`,
    `Reply-To: ${contact.email}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    wrapBase64(Buffer.from(body, "utf8").toString("base64")),
    "",
  ].join("\r\n");

  return Buffer.from(mime, "utf8").toString("base64url");
}

export function createGmailSender(env, fetchImpl = globalThis.fetch) {
  let cachedAccessToken = "";
  let tokenExpiresAt = 0;
  let tokenRefreshPromise;

  async function getAccessToken({ clientId, clientSecret, refreshToken }) {
    if (cachedAccessToken && Date.now() < tokenExpiresAt - 60_000) {
      return cachedAccessToken;
    }

    if (!tokenRefreshPromise) {
      tokenRefreshPromise = (async () => {
        const response = await fetchImpl(TOKEN_URL, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            client_id: clientId,
            client_secret: clientSecret,
            refresh_token: refreshToken,
            grant_type: "refresh_token",
          }),
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });

        if (!response.ok) {
          throw new Error(`Google OAuth token request failed (HTTP ${response.status}).`);
        }

        const data = await response.json();
        if (typeof data.access_token !== "string" || !data.access_token) {
          throw new Error("Google OAuth token response was incomplete.");
        }

        cachedAccessToken = data.access_token;
        const lifetimeSeconds = Number(data.expires_in);
        tokenExpiresAt = Date.now() + (Number.isFinite(lifetimeSeconds) ? lifetimeSeconds : 3600) * 1000;
        return cachedAccessToken;
      })().finally(() => {
        tokenRefreshPromise = undefined;
      });
    }

    return tokenRefreshPromise;
  }

  return async contact => {
    const clientId = String(env.GMAIL_CLIENT_ID ?? "").trim();
    const clientSecret = String(env.GMAIL_CLIENT_SECRET ?? "").trim();
    const refreshToken = String(env.GMAIL_REFRESH_TOKEN ?? "").trim();
    const sender = String(env.GMAIL_USER ?? "").trim();
    const recipient = String(env.CONTACT_TO_EMAIL ?? "").trim();

    if (!clientId || !clientSecret || !refreshToken || !sender || !recipient) {
      if (env.NODE_ENV !== "production") {
        console.info("[contact preview] Gmail API is not configured; this test submission was not emailed.");
        return "preview";
      }
      throw configurationError();
    }

    if (!emailSchema.safeParse(sender).success || !emailSchema.safeParse(recipient).success) {
      throw configurationError();
    }

    const accessToken = await getAccessToken({ clientId, clientSecret, refreshToken });
    const response = await fetchImpl(SEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw: makeRawMessage({ sender, recipient, contact }) }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`Gmail API send failed (HTTP ${response.status}).`);
    }

    return "email";
  };
}
