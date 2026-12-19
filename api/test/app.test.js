import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createBrevoSender } from "../src/brevo.js";

const validMessage = {
  name: "Akhil Example",
  email: "visitor@example.com",
  company: "Example Co",
  subject: "Website growth project",
  message: "I would like to discuss a search and website project.",
  website: "",
};

const brevoEnv = {
  NODE_ENV: "production",
  BREVO_API_KEY: "test-brevo-api-key",
  BREVO_FROM_EMAIL: "sender@example.com",
  BREVO_FROM_NAME: "Portfolio Contact",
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

test("production requests fail clearly when Brevo is not configured", async () => {
  const app = createApp({ env: { NODE_ENV: "production" } });
  const response = await request(app).post("/api/contact").send(validMessage);
  assert.equal(response.status, 503);
  assert.match(response.body.error, /not configured/i);
});

test("development submissions without Brevo credentials are preview-only", async () => {
  const app = createApp({ env: { NODE_ENV: "development" } });
  const response = await request(app).post("/api/contact").send(validMessage);
  assert.equal(response.status, 202);
  assert.equal(response.body.delivery, "preview");
});

test("Brevo sender calls the HTTPS API with safe sender, recipient, and visitor reply-to", async () => {
  let call;
  const sender = createBrevoSender(brevoEnv, async (url, options) => {
    call = { url, options };
    return jsonResponse({ messageId: "brevo-message-id" }, 201);
  });

  assert.equal(await sender(validMessage), "email");
  assert.equal(call.url, "https://api.brevo.com/v3/smtp/email");
  assert.equal(call.options.method, "POST");
  assert.equal(call.options.headers["api-key"], brevoEnv.BREVO_API_KEY);
  assert.equal(call.options.headers["content-type"], "application/json");
  const body = JSON.parse(call.options.body);
  assert.deepEqual(body.sender, { name: "Portfolio Contact", email: "sender@example.com" });
  assert.deepEqual(body.to, [{ email: "inbox@example.com" }]);
  assert.deepEqual(body.replyTo, { email: "visitor@example.com", name: "Akhil Example" });
  assert.equal(body.subject, "[Portfolio contact] Website growth project");
  assert.match(body.textContent, /I would like to discuss/);
  assert.doesNotMatch(call.options.body, /test-brevo-api-key/);
});

test("Brevo provider failures return generic errors without exposing credentials or provider details", async () => {
  const app = createApp({
    env: brevoEnv,
    fetchImpl: async () => jsonResponse({ message: "sensitive-provider-detail" }, 401),
  });
  const response = await request(app).post("/api/contact").send(validMessage);
  assert.equal(response.status, 502);
  assert.doesNotMatch(response.text, /sensitive-provider-detail|test-brevo-api-key/);
});

test("production CORS blocks unlisted browser origins", async () => {
  const app = createApp({ env: { NODE_ENV: "production", ALLOWED_ORIGINS: "https://portfolio.example" }, sendEmail: async () => "email" });
  const response = await request(app).post("/api/contact").set("Origin", "https://attacker.example").send(validMessage);
  assert.equal(response.status, 403);
});
