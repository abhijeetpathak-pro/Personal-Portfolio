import { useState, type FormEvent } from "react";
import { person } from "@/data/portfolio";

const apiBase = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

type Status = { kind: "idle" | "sending" | "sent" | "preview" | "error"; text: string };

export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle", text: "" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({ kind: "sending", text: "Sending your message…" });
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = {
      name: String(values.get("name") ?? ""),
      email: String(values.get("email") ?? ""),
      company: String(values.get("company") ?? ""),
      subject: String(values.get("subject") ?? ""),
      message: String(values.get("message") ?? ""),
      website: String(values.get("website") ?? ""),
    };

    try {
      const response = await fetch(`${apiBase}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Your message could not be sent. Please try again or email directly.");
      form.reset();
      if (result.delivery === "preview") {
        setStatus({ kind: "preview", text: "Preview test received, but not emailed. Email delivery becomes active after the Render API is deployed with SMTP settings." });
      } else {
        setStatus({ kind: "sent", text: `Thanks for reaching out. Your message has been sent to ${person.name}.` });
      }
    } catch (error) {
      setStatus({ kind: "error", text: error instanceof Error ? error.message : "Something went wrong. Please email directly instead." });
    }
  }

  return (
    <div className="contact-card">
      <form onSubmit={handleSubmit} className="contact-form">
        <div className="form-row">
          <label className="form-field">Your name<input name="name" autoComplete="name" required minLength={2} maxLength={100} placeholder="Name" /></label>
          <label className="form-field">Email address<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label>
        </div>
        <div className="form-row">
          <label className="form-field">Company <span className="optional">optional</span><input name="company" autoComplete="organization" maxLength={120} placeholder="Company or brand" /></label>
          <label className="form-field">Subject<input name="subject" required minLength={3} maxLength={140} placeholder="What would you like to discuss?" /></label>
        </div>
        <label className="form-field">Your message<textarea name="message" required minLength={10} maxLength={4000} rows={5} placeholder="Share a little context…" /></label>
        <label className="honeypot" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
        <div className="form-bottom">
          <p className="form-privacy">Your message will be sent to {person.email}. Please don't include sensitive personal information.</p>
          <button className="button button-primary" type="submit" disabled={status.kind === "sending"}>
            {status.kind === "sending" ? "Sending…" : "Send message"}<span aria-hidden="true">↗</span>
          </button>
        </div>
        <p className={`form-status ${status.kind}`} aria-live="polite" role={status.kind === "error" ? "alert" : "status"}>{status.text}</p>
      </form>
    </div>
  );
}
