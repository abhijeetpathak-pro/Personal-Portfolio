import { brand } from "@shared/brand.config";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { dateTime, relativeAgo, zoneLabel } from "@/lib/time";
import type { AdminCall } from "@/lib/types";
import { MailIcon } from "../site";

const STATUS_LABEL: Record<string, string> = {
  requested: "Needs your answer",
  proposed: "Waiting for them",
  confirmed: "Confirmed",
  declined: "Declined",
  cancelled: "Cancelled",
};
const STATUS_DOT: Record<string, string> = {
  requested: "var(--brand-amber)",
  proposed: "var(--brand-magenta)",
  confirmed: "var(--brand-cyan)",
  declined: "#6e9c8b",
  cancelled: "#6e9c8b",
};

type Mode = null | "confirm" | "propose" | "decline";

function CallCard({ call }: { call: AdminCall }) {
  const utils = trpc.useUtils();
  const [mode, setMode] = useState<Mode>(null);
  const [link, setLink] = useState(call.meetingLink || brand.contact.meetingLink);
  const [message, setMessage] = useState("");
  const [slot, setSlot] = useState("");
  const slots = trpc.admin.slots.useQuery({ id: call.id }, { enabled: mode === "propose" });
  const done = () => {
    setMode(null);
    setMessage("");
    utils.admin.overview.invalidate();
  };
  const onError = (e: { message: string }) => toast.error(e.message);
  const confirm = trpc.admin.confirmCall.useMutation({ onSuccess: () => (toast.success(`Confirmed. ${call.name} sees it on their page.`), done()), onError });
  const propose = trpc.admin.proposeCall.useMutation({ onSuccess: () => (toast.success("New time sent."), done()), onError });
  const decline = trpc.admin.declineCall.useMutation({ onSuccess: () => (toast.success("Declined."), done()), onError });
  const closed = call.status === "declined" || call.status === "cancelled";
  const pending = confirm.isPending || propose.isPending || decline.isPending;
  const guestTz = call.visitorTimeZone && call.visitorTimeZone !== brand.timeZone ? call.visitorTimeZone : null;

  return (
    <article className={`glass-soft p-5 md:p-7 ${closed ? "opacity-70" : ""}`}>
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <span className="status-pill" style={{ ["--dot" as string]: STATUS_DOT[call.status] }}>
            {STATUS_LABEL[call.status] ?? call.status}
          </span>
          <h3 className="mt-4 text-[1.5rem] font-extrabold tracking-[-0.02em]">
            {call.name}
            {call.company ? <span className="muted font-semibold"> · {call.company}</span> : null}
          </h3>
          {call.hiringFor ? <div className="mt-1">{call.hiringFor}</div> : null}
        </div>
        <div className="md:text-right">
          <div className={`text-[1.25rem] font-bold ${call.status === "proposed" ? "muted line-through" : ""}`}>
            {dateTime(call.slotStart, brand.timeZone)}
          </div>
          {call.status === "proposed" && call.proposedStart ? (
            <div className="text-[1.25rem] font-bold text-[var(--brand-cyan)]">{dateTime(call.proposedStart, brand.timeZone)}</div>
          ) : null}
          <div className="muted">
            {zoneLabel(brand.timeZone)}
            {guestTz ? ` · they're in ${zoneLabel(guestTz)}` : ""}
          </div>
        </div>
      </div>

      {call.note ? <p className="mt-4 rounded-xl bg-[rgba(4,30,22,0.5)] px-4 py-3 text-[1.05rem]">“{call.note}”</p> : null}

      <div className="mt-5 flex flex-wrap gap-2">
        <a href={`mailto:${call.email}`} className="btn btn-quiet min-w-0 max-w-full">
          <MailIcon /> <span className="truncate">{call.email}</span>
        </a>
        <Link href={`/call/${call.token}`} className="btn btn-quiet">
          Their page
        </Link>
        <span className="muted self-center px-2">asked {relativeAgo(call.createdAt)}</span>
      </div>

      {!closed ? (
        <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--hairline)] pt-5">
          {call.status !== "confirmed" ? (
            <button type="button" className="tab" aria-pressed={mode === "confirm"} onClick={() => setMode(mode === "confirm" ? null : "confirm")}>
              Confirm
            </button>
          ) : null}
          <button type="button" className="tab" aria-pressed={mode === "propose"} onClick={() => setMode(mode === "propose" ? null : "propose")}>
            Suggest another time
          </button>
          <button type="button" className="tab" aria-pressed={mode === "decline"} onClick={() => setMode(mode === "decline" ? null : "decline")}>
            Decline
          </button>
        </div>
      ) : null}

      {mode ? (
        <div className="mt-5 grid gap-4">
          {mode === "confirm" ? (
            <label className="block">
              <span className="field-label">Video call link</span>
              <input className="field" value={link} onChange={e => setLink(e.target.value)} placeholder="https://" />
            </label>
          ) : null}
          {mode === "propose" ? (
            <label className="block">
              <span className="field-label">New time ({zoneLabel(brand.timeZone)})</span>
              <select className="field" value={slot} onChange={e => setSlot(e.target.value)}>
                <option value="">{slots.isLoading ? "Loading times…" : "Pick a time"}</option>
                {(slots.data?.slots ?? []).map(s => (
                  <option key={s} value={s}>
                    {dateTime(s, brand.timeZone)}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <label className="block">
            <span className="field-label">Message on their page</span>
            <textarea
              className="field"
              rows={2}
              value={message}
              maxLength={500}
              onChange={e => setMessage(e.target.value)}
              placeholder={mode === "decline" ? "Thanks for reaching out. I've accepted another offer." : `Thanks ${call.name.split(" ")[0]}, talk soon.`}
            />
          </label>
          <button
            type="button"
            disabled={pending || (mode === "propose" && !slot)}
            className={`btn ${mode === "decline" ? "btn-danger" : "btn-amber"} w-full sm:w-auto sm:self-start`}
            onClick={() => {
              if (mode === "confirm") confirm.mutate({ id: call.id, meetingLink: link.trim(), message });
              if (mode === "propose" && slot) propose.mutate({ id: call.id, slot, message });
              if (mode === "decline") decline.mutate({ id: call.id, message });
            }}
          >
            {pending
              ? "Saving…"
              : mode === "confirm"
                ? `Confirm ${dateTime(call.slotStart, brand.timeZone)}`
                : mode === "propose"
                  ? slot
                    ? `Send ${dateTime(slot, brand.timeZone)}`
                    : "Pick a time"
                  : "Decline call"}
          </button>
        </div>
      ) : null}
    </article>
  );
}

export function AdminCalls({ calls }: { calls: AdminCall[] }) {
  const groups = [
    { title: "Needs your answer", items: calls.filter(c => c.status === "requested") },
    { title: "Waiting for them", items: calls.filter(c => c.status === "proposed") },
    { title: "Confirmed", items: calls.filter(c => c.status === "confirmed") },
    { title: "Closed", items: calls.filter(c => c.status === "declined" || c.status === "cancelled") },
  ].filter(g => g.items.length);

  if (!calls.length) {
    return <div className="glass-soft p-8 text-[1.1rem]">No call requests yet.</div>;
  }
  return (
    <div className="flex flex-col gap-10">
      {groups.map(g => (
        <section key={g.title}>
          <h2 className="mb-4 text-[1.3rem] font-bold">
            {g.title} <span className="muted mono">{g.items.length}</span>
          </h2>
          <div className="flex flex-col gap-4">
            {g.items.map(c => (
              <CallCard key={c.id} call={c} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
