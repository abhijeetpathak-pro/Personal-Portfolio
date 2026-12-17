import { brand } from "@shared/brand.config";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { dateTime, groupByLocalDay, localTimeZone, timeOnly, zoneLabel } from "@/lib/time";

export function SlotPicker({
  slots,
  value,
  onChange,
  loading,
  timeZone,
}: {
  slots: string[];
  value: string | null;
  onChange: (slot: string) => void;
  loading?: boolean;
  timeZone: string;
}) {
  const days = useMemo(() => groupByLocalDay(slots, timeZone), [slots, timeZone]);
  const [dayKey, setDayKey] = useState<string | null>(null);

  useEffect(() => {
    if (!days.length) return;
    if (value) {
      const owner = days.find(d => d.slots.includes(value));
      if (owner) {
        setDayKey(owner.key);
        return;
      }
    }
    if (!dayKey || !days.some(d => d.key === dayKey)) setDayKey(days[0].key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days]);

  const day = days.find(d => d.key === dayKey) ?? days[0];

  if (loading) {
    return (
      <div className="flex gap-2" aria-busy="true">
        {[0, 1, 2, 3, 4].map(i => (
          <div key={i} className="day animate-pulse opacity-50" />
        ))}
      </div>
    );
  }
  if (!days.length) {
    return <p className="muted">No open times in the next two weeks. Send an email instead.</p>;
  }

  return (
    <div>
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-2" role="group" aria-label="Day">
        {days.map(d => (
          <button
            key={d.key}
            type="button"
            className="day"
            aria-pressed={d.key === day?.key}
            aria-label={d.long}
            onClick={() => setDayKey(d.key)}
          >
            <span className="wd">{d.weekday}</span>
            <span className="dn">{d.day}</span>
            <span className="wd">{d.month}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label={day ? `Times on ${day.long}` : "Times"}>
        {day?.slots.map(s => (
          <button key={s} type="button" className="slot" aria-pressed={s === value} onClick={() => onChange(s)}>
            {timeOnly(s, timeZone)}
          </button>
        ))}
      </div>
    </div>
  );
}

type FormState = { name: string; email: string; company: string; hiringFor: string; note: string };
const EMPTY: FormState = { name: "", email: "", company: "", hiringFor: "", note: "" };

export function CallBooking() {
  const tz = useMemo(() => localTimeZone(), []);
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const slotsQuery = trpc.calls.slots.useQuery(undefined, { refetchOnWindowFocus: true });
  const [slot, setSlot] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  const request = trpc.calls.request.useMutation({
    onSuccess: ({ token }) => {
      navigate(`/call/${token}`);
    },
    onError: err => {
      toast.error(err.message);
      if (err.data?.code === "CONFLICT" || err.data?.code === "BAD_REQUEST") {
        setSlot(null);
        utils.calls.slots.invalidate();
      }
    },
  });

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors(x => ({ ...x, [k]: undefined }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slot) return;
    const next: typeof errors = {};
    if (form.name.trim().length < 2) next.name = "Please add your name";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = "Please add a valid email";
    setErrors(next);
    if (Object.keys(next).length) return;
    request.mutate({ ...form, slot, timeZone: tz });
  };

  const label = request.isPending
    ? "Sending…"
    : slot
      ? `Request ${dateTime(slot, tz)}`
      : "Pick a time";

  return (
    <form onSubmit={submit} className="glass p-5 md:p-8" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-[1.3rem] font-bold">{brand.calls.durationMinutes} min · video call</div>
        <span className="tag">{zoneLabel(tz)} time</span>
      </div>
      <div className="hairline my-5" />
      <SlotPicker slots={slotsQuery.data?.slots ?? []} value={slot} onChange={setSlot} loading={slotsQuery.isLoading} timeZone={tz} />

      <div className={`grid transition-[grid-template-rows,opacity] duration-500 ${slot ? "mt-6 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-40"}`}>
        <div className="min-h-0 overflow-hidden">
          <div className="grid gap-4 p-[3px] sm:grid-cols-2">
            <label className="block">
              <span className="field-label">Your name</span>
              <input className="field" value={form.name} onChange={set("name")} autoComplete="name" placeholder="Hannah Okafor" aria-invalid={!!errors.name} disabled={!slot} />
              {errors.name ? <span className="mt-2 block text-[#ff92c6]">{errors.name}</span> : null}
            </label>
            <label className="block">
              <span className="field-label">Work email</span>
              <input className="field" type="email" value={form.email} onChange={set("email")} autoComplete="email" placeholder="you@company.com" aria-invalid={!!errors.email} disabled={!slot} />
              {errors.email ? <span className="mt-2 block text-[#ff92c6]">{errors.email}</span> : null}
            </label>
            <label className="block">
              <span className="field-label">Company</span>
              <input className="field" value={form.company} onChange={set("company")} autoComplete="organization" placeholder="Brightlane Labs" disabled={!slot} />
            </label>
            <label className="block">
              <span className="field-label">Role you're hiring for</span>
              <input className="field" value={form.hiringFor} onChange={set("hiringFor")} placeholder="Senior front-end engineer" disabled={!slot} />
            </label>
            <label className="block sm:col-span-2">
              <span className="field-label">Anything to know before we talk?</span>
              <textarea className="field" value={form.note} onChange={set("note")} rows={3} maxLength={1000} disabled={!slot} />
            </label>
          </div>
        </div>
      </div>

      <button type="submit" className={`btn mt-6 w-full ${slot ? "btn-amber" : "btn-quiet"}`} disabled={!slot || request.isPending}>
        {label}
      </button>
    </form>
  );
}
