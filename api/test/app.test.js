import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createGmailSender } from "../src/gmail.js";

const validMessage = {
  name: "Akhil Example",
  email: "visitor@example.com",
  company: "Example Co",
  subject: "Website growth project",
  message: "I would like to discuss a search and website project.",
  website: "",
};

const gmailEnv = {
  NODE_ENV: "production",
  GMAIL_CLIENT_ID: "example-client-id",
  GMAIL_CLIENT_SECRET: "example-client-secret",
  GMAIL_REFRESH_TOKEN: "example-refresh-token",
  GMAIL_USER: "sender@example.com",
  CONTACT_TO_EMAIL: "inbox@example.com",
};

function jsonResponse(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

test("health endpoint reports API readiness", async () => {
  const app = createApp({ env: { NODE_ENV: "test" }, sendEmail: async () => "test" });
  const response = await request(app).get("/healthz");
  assert.equal(response.status, 200);
  assert.equal(response.body.ok, true);
});

test("valid contact request is passed to the email sender", async () => {
  let received;
  const app = createApp({ env: { NODE_ENV: "test" }, sendEmail: async data => { received = data; return "email"; } });
  const response = await request(app).post("/api/contact").send(validMessage);
  assert.equal(response.status, 202);
  assert.equal(response.body.delivery, "email");
  assert.equal(received.email, validMessage.email);
  assert.equal(received.message, validMessage.message);
});

test("invalid email and too-short message are rejected", async () => {
  const app = createApp({ env: { NODE_ENV: "test" }, sendEmail: async () => "email" });
  const response = await request(app).post("/api/contact").send({ ...validMessage, email: "not-an-email", message: "short" });
  assert.equal(response.status, 400);
});

test("honeypot submissions are acknowledged without sending email", async () => {
  let sent = false;
  const app = createApp({ env: { NODE_ENV: "test" }, sendEmail: async () => { sent = true; return "email"; } });
  const response = await request(app).post("/api/contact").send({ ...validMessage, website: "bot-filled-this" });
  assert.equal(response.status, 202);
  assert.equal(response.body.delivery, "filtered");
  assert.equal(sent, false);
});

test("production requests fail clearly when Gmail OAuth is not configured", async () => {
  const app = createApp({ env: { NODE_ENV: "production" } });
  const response = await request(app).post("/api/contact").send(validMessage);
  assert.equal(response.status, 503);
  assert.match(response.body.error, /not configured/i);
});

test("development submissions without Gmail OAuth are preview-only", async () => {
  const app = createApp({ env: { NODE_ENV: "development" } });
  const response = await request(app).post("/api/contact").send(validMessage);
  assert.equal(response.status, 202);
  assert.equal(response.body.delivery, "preview");
});

test("Gmail sender exchanges OAuth refresh token and sends a base64url MIME message", async () => {
  const calls = [];
  const sender = createGmailSender(gmailEnv, async (url, options) => {
    calls.push({ url, options });
    if (url === "https://oauth2.googleapis.com/token") {
      return jsonResponse({ access_token: "temporary-access-token", expires_in: 3600 });
    }
    return jsonResponse({ id: "gmail-message-id" });
  });

  assert.equal(await sender(validMessage), "email");
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, "https://oauth2.googleapis.com/token");
  const tokenRequest = new URLSearchParams(calls[0].options.body);
  assert.equal(tokenRequest.get("grant_type"), "refresh_token");
  assert.equal(tokenRequest.get("refresh_token"), gmailEnv.GMAIL_REFRESH_TOKEN);
  assert.equal(calls[1].url, "https://gmail.googleapis.com/gmail/v1/users/me/messages/send");
  assert.equal(calls[1].options.headers.Authorization, "Bearer temporary-access-token");

  const raw = JSON.parse(calls[1].options.body).raw;
  assert.match(raw, /^[A-Za-z0-9_-]+$/);
  const mime = Buffer.from(raw, "base64url").toString("utf8");
  assert.match(mime, /From: .*sender@example\.com/);
  assert.match(mime, /To: inbox@example\.com/);
  assert.match(mime, /Reply-To: visitor@example\.com/);
  assert.match(mime, /Subject: =\?UTF-8\?B\?.+\?=/);
  assert.match(mime, /Content-Transfer-Encoding: base64/);
  assert.match(Buffer.from(mime.split("\r\n\r\n").at(-1).replace(/\r\n/g, ""), "base64").toString("utf8"), /I would like to discuss/);
});

test("Gmail access token is cached while sending multiple messages", async () => {
  let tokenRequests = 0;
  let sendRequests = 0;
  const sender = createGmailSender(gmailEnv, async url => {
    if (url === "https://oauth2.googleapis.com/token") {
      tokenRequests += 1;
      return jsonResponse({ access_token: "cached-access-token", expires_in: 3600 });
    }
    sendRequests += 1;
    return jsonResponse({ id: `message-${sendRequests}` });
  });

  await sender(validMessage);
  await sender(validMessage);
  assert.equal(tokenRequests, 1);
  assert.equal(sendRequests, 2);
});

test("Gmail provider failures return a generic error and do not expose response secrets", async () => {
  let calls = 0;
  const app = createApp({
    env: gmailEnv,
    fetchImpl: async url => {
      calls += 1;
      if (url === "https://oauth2.googleapis.com/token") return jsonResponse({ access_token: "access-token", expires_in: 3600 });
      return jsonResponse({ error: "sensitive-provider-detail" }, 403);
    },
  });
  const response = await request(app).post("/api/contact").send(validMessage);
  assert.equal(calls, 2);
  assert.equal(response.status, 502);
  assert.doesNotMatch(response.text, /sensitive-provider-detail|access-token/);
});

test("production CORS blocks unlisted browser origins", async () => {
  const app = createApp({ env: { NODE_ENV: "production", ALLOWED_ORIGINS: "https://portfolio.example" }, sendEmail: async () => "email" });
  const response = await request(app).post("/api/contact").set("Origin", "https://attacker.example").send(validMessage);
  assert.equal(response.status, 403);
});
