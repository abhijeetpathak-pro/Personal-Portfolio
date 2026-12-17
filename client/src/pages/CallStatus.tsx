import { brand } from "@shared/brand.config";
import { useMemo, useState } from "react";
import { Link, useParams } from "wouter";
import { toast } from "sonner";
import { SlotPicker } from "@/components/CallBooking";
import { CalendarIcon, ExternalIcon, MailIcon, SiteFooter, SiteNav, WhatsappIcon } from "@/components/site";
import { usePageTitle } from "@/lib/hooks";
import { trpc } from "@/lib/trpc";
import { dateTime, icsFile, localTimeZone, mailto, relativeAgo, timeOnly, whatsapp, zoneLabel } from "@/lib/time";
import NotFound from "./NotFound";

const STATUS: Record<string, { title: string; tone: string; dot: string }> = {
  requested: { title: "Request sent", tone: "Waiting for confirmation", dot: "var(--brand-amber)" },
  confirmed: { title: "Call confirmed", tone: "Confirmed", dot: "var(--brand-cyan)" },
  proposed: { title: "New time suggested", tone: "Your answer needed", dot: "var(--brand-magenta)" },
  declined: { title: "This call won't happen", tone: "Declined", dot: "#6e9c8b" },
  cancelled: { title: "You cancelled this call", tone: "Cancelled", dot: "#6e9c8b" },
};

const EVENT_LABEL: Record<string, string> = {
  requested: "You asked for a call",
  confirmed: `${brand.shortName} confirmed the call`,
  proposed: `${brand.shortName} suggested a new time`,
  declined: `${brand.shortName} declined`,
  cancelled: "You cancelled",
  rescheduled: "You changed the time",
  accepted: "You accepted the new time",
};

export default function CallStatus() {
  const { token = "" } = useParams<{ token: string }>();
  const tz = useMemo(() => localTimeZone(), []);
  const utils = trpc.useUtils();
  const query = trpc.calls.byToken.useQuery({ token }, { retry: false, refetchInterval: 15000, refetchOnWindowFocus: true });
  const [picking, setPicking] = useState(false);
  const [newSlot, setNewSlot] = useState<string | null>(null);
  const [armCancel, setArmCancel] = useState(false);
  const [copied, setCopied] = useState(false);
  const slots = trpc.calls.slots.useQuery({ token }, { enabled: picking });
  usePageTitle(`Your call — ${brand.name}`);

  const refresh = () => {
    utils.calls.byToken.invalidate({ token });
    utils.calls.slots.invalidate();
  };
  const accept = trpc.calls.acceptProposal.useMutation({ onSuccess: refresh, onError: e => toast.error(e.message) });
  const cancel = trpc.calls.cancel.useMutation({
    onSuccess: () => {
      setArmCancel(false);
      refresh();
    },
    onError: e => toast.error(e.message),
  });
  const reschedule = trpc.calls.reschedule.useMutation({
    onSuccess: () => {
      setPicking(false);
      setNewSlot(null);
      refresh();
    },
    onError: e => {
      toast.error(e.message);
      setNewSlot(null);
      utils.calls.slots.invalidate();
    },
  });

  if (query.error?.data?.code === "NOT_FOUND" || query.error?.data?.code === "BAD_REQUEST") return <NotFound />;

  const call = query.data?.call;
  const events = query.data?.events ?? [];
  const meta = call ? STATUS[call.status] ?? STATUS.requested : null;
  const open = call && call.status !== "cancelled" && call.status !== "declined";
  const shownTime = call ? (call.status === "proposed" && call.proposedStart ? call.proposedStart : call.slotStart) : null;
  const ownerTz = brand.timeZone !== tz;
  const message = call
    ? `Hi ${brand.shortName}, this is ${call.name}${call.company ? ` from ${call.company}` : ""}. About our ${brand.calls.durationMinutes}-minute call on ${dateTime(call.slotStart, tz, true)}: `
    : "";

  return (
    <div className="forest grain min-h-screen overflow-x-clip">
      <SiteNav />
      <main className="container-x py-10 lg:py-16">
        {!call || !meta || !shownTime ? (
          <div className="mx-auto max-w-[880px]" aria-busy="true">
            <div className="glass h-[420px] animate-pulse" />
          </div>
        ) : (
          <div className="mx-auto grid max-w-[1180px] gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
            <section className="glass p-6 md:p-10" aria-live="polite">
              <span className="status-pill" style={{ ["--dot" as string]: meta.dot }}>
                {meta.tone}
              </span>
              <h1 className="display mt-6 text-[40px] md:text-[60px]">{meta.title}</h1>

              <div className="mt-8 rounded-2xl border border-[rgba(174,240,211,0.18)] bg-[rgba(4,30,22,0.5)] p-5 md:p-7">
                {call.status === "proposed" ? (
                  <div className="mono muted mb-2 line-through">{dateTime(call.slotStart, tz)}</div>
                ) : null}
                <div className={`text-[1.7rem] font-extrabold tracking-[-0.03em] md:text-[2.3rem] ${open ? "" : "opacity-60 line-through"}`}>
                  {dateTime(shownTime, tz)}
                </div>
                <div className="muted mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  <span>
                    {brand.calls.durationMinutes} min · {zoneLabel(tz)} time
                  </span>
                  {ownerTz ? (
                    <span>
                      {timeOnly(shownTime, brand.timeZone)} for {brand.shortName} ({zoneLabel(brand.timeZone)})
                    </span>
                  ) : null}
                </div>
              </div>

              {call.ownerMessage ? (
                <div className="mt-6 flex items-start gap-4">
                  <img src={brand.logo.mark} alt="" className="h-12 w-12 shrink-0" />
                  <div className="glass-soft px-5 py-4 text-[1.05rem]">
                    <div className="mb-1 font-bold">{brand.shortName}</div>
                    {call.ownerMessage}
                  </div>
                </div>
              ) : null}

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {call.status === "confirmed" && call.meetingLink ? (
                  <>
                    <a href={call.meetingLink} target="_blank" rel="noopener noreferrer" className="btn btn-cyan">
                      <ExternalIcon /> Join the call
                    </a>
                    <a
                      className="btn btn-quiet"
                      download="call.ics"
                      href={icsFile({
                        start: call.slotStart,
                        minutes: brand.calls.durationMinutes,
                        title: `Call with ${brand.name}`,
                        description: `${brand.calls.durationMinutes}-minute call. Join: ${call.meetingLink}`,
                        url: call.meetingLink,
                      })}
                    >
                      <CalendarIcon /> Add to calendar
                    </a>
                  </>
                ) : null}
                {call.status === "proposed" ? (
                  <button type="button" className="btn btn-amber" disabled={accept.isPending} onClick={() => accept.mutate({ token })}>
                    {accept.isPending ? "Accepting…" : `Accept ${dateTime(shownTime, tz)}`}
                  </button>
                ) : null}
                {open ? (
                  <button type="button" className="btn btn-quiet" aria-expanded={picking} onClick={() => setPicking(v => !v)}>
                    {picking ? "Keep this time" : call.status === "proposed" ? "Pick another time" : "Change time"}
                  </button>
                ) : null}
                {open ? (
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={cancel.isPending}
                    onClick={() => (armCancel ? cancel.mutate({ token }) : setArmCancel(true))}
                    onBlur={() => setArmCancel(false)}
                  >
                    {cancel.isPending ? "Cancelling…" : armCancel ? "Tap again to cancel" : "Cancel call"}
                  </button>
                ) : (
                  <Link href="/#call" className="btn btn-amber">
                    Book a new time
                  </Link>
                )}
              </div>

              {picking && open ? (
                <div className="mt-8 border-t border-[var(--hairline)] pt-8">
                  <SlotPicker slots={slots.data?.slots ?? []} value={newSlot} onChange={setNewSlot} loading={slots.isLoading} timeZone={tz} />
                  <button
                    type="button"
                    className={`btn mt-6 w-full ${newSlot ? "btn-amber" : "btn-quiet"}`}
                    disabled={!newSlot || reschedule.isPending}
                    onClick={() => newSlot && reschedule.mutate({ token, slot: newSlot })}
                  >
                    {reschedule.isPending ? "Saving…" : newSlot ? `Move to ${dateTime(newSlot, tz)}` : "Pick a new time"}
                  </button>
                </div>
              ) : null}
            </section>

            <aside className="flex flex-col gap-6">
              <div className="glass-soft p-6">
                <div className="font-bold">Message {brand.shortName}</div>
                <div className="mt-4 flex flex-col gap-3">
                  <a className="btn btn-quiet w-full" href={mailto(`Our call — ${call.name}`, message)}>
                    <MailIcon /> Email
                  </a>
                  <a className="btn btn-quiet w-full" href={whatsapp(message)} target="_blank" rel="noopener noreferrer">
                    <WhatsappIcon /> WhatsApp
                  </a>
                  <button
                    type="button"
                    className={`btn w-full ${copied ? "btn-cyan" : "btn-quiet"}`}
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(window.location.href);
                        setCopied(true);
                        window.setTimeout(() => setCopied(false), 2400);
                      } catch {
                        toast.error("Copy the address from your browser bar instead.");
                      }
                    }}
                  >
                    {copied ? "Link copied ✓" : "Copy link to this page"}
                  </button>
                </div>
              </div>

              <div className="glass-soft p-6">
                <div className="font-bold">History</div>
                <ol className="mt-5 flex flex-col gap-5 border-l border-[var(--hairline)] pl-5">
                  {[...events].reverse().map(e => (
                    <li key={e.id} className="relative">
                      <span className="absolute -left-[27px] top-[7px] h-3 w-3 rounded-full bg-[var(--brand-cyan)] shadow-[0_0_0_4px_rgba(53,224,208,0.14)]" />
                      <div className="font-semibold">{EVENT_LABEL[e.type] ?? e.type}</div>
                      <div className="muted">
                        {e.type === "rescheduled" || e.type === "accepted" ? `${e.detail ? dateTime(e.detail, tz) : ""} · ` : ""}
                        {relativeAgo(e.at)}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
