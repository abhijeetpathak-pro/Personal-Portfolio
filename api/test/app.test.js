import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../src/app.js";

const validMessage = {
  name: "Akhil Example",
  email: "visitor@example.com",
  company: "Example Co",
  subject: "Website growth project",
  message: "I would like to discuss a search and website project.",
  website: "",
};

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

test("production requests fail clearly when SMTP is not configured", async () => {
  const app = createApp({ env: { NODE_ENV: "production" } });
  const response = await request(app).post("/api/contact").send(validMessage);
  assert.equal(response.status, 503);
  assert.match(response.body.error, /not configured/i);
});

test("production CORS blocks unlisted browser origins", async () => {
  const app = createApp({ env: { NODE_ENV: "production", ALLOWED_ORIGINS: "https://portfolio.example" }, sendEmail: async () => "email" });
  const response = await request(app).post("/api/contact").set("Origin", "https://attacker.example").send(validMessage);
  assert.equal(response.status, 403);
});
