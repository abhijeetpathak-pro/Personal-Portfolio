import { brand, statusKeys, type StatusKey } from "@shared/brand.config";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { fileToBase64 } from "@/lib/hooks";
import { trpc } from "@/lib/trpc";
import type { AdminOverview } from "@/lib/types";
import { DownloadIcon } from "../site";

export function AdminStatus({ profile }: { profile: AdminOverview["profile"] }) {
  const utils = trpc.useUtils();
  const [status, setStatus] = useState<StatusKey>((profile?.status as StatusKey) ?? "open");
  const [note, setNote] = useState(profile?.statusNote ?? "");
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setSaved(false);
  }, [status, note]);

  const refresh = () => {
    utils.admin.overview.invalidate();
    utils.portfolio.home.invalidate();
  };
  const save = trpc.admin.setStatus.useMutation({
    onSuccess: () => {
      refresh();
      setSaved(true);
    },
    onError: e => toast.error(e.message),
  });
  const uploadCv = trpc.admin.uploadCv.useMutation({ onSuccess: () => (toast.success("New CV is live"), refresh()), onError: e => toast.error(e.message) });
  const resetCv = trpc.admin.resetCv.useMutation({ onSuccess: () => (toast.success("Sample CV restored"), refresh()), onError: e => toast.error(e.message) });

  const dirty = status !== profile?.status || note !== (profile?.statusNote ?? "");
  const updated = profile?.cvUpdatedAt
    ? new Intl.DateTimeFormat(brand.locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(profile.cvUpdatedAt))
    : "";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
      <section className="glass p-6 md:p-8">
        <h2 className="text-[1.5rem] font-extrabold tracking-[-0.02em]">Open-to-work status</h2>
        <div className="mt-6 grid gap-2" role="radiogroup" aria-label="Status">
          {statusKeys.map(k => (
            <button key={k} type="button" role="radio" aria-checked={status === k} aria-pressed={status === k} className="tab" onClick={() => setStatus(k)}>
              {brand.statusLabels[k]}
            </button>
          ))}
        </div>
        <label className="mt-6 block">
          <span className="field-label">Line under the hero</span>
          <textarea className="field" rows={3} maxLength={200} value={note} onChange={e => setNote(e.target.value)} />
          <span className="muted mt-2 block text-right mono">{note.length}/200</span>
        </label>
        <button
          type="button"
          className={`btn mt-4 w-full ${saved && !dirty ? "btn-cyan" : dirty ? "btn-amber" : "btn-quiet"}`}
          disabled={save.isPending || (!dirty && !saved)}
          onClick={() => save.mutate({ status, statusNote: note })}
        >
          {save.isPending ? "Saving…" : saved && !dirty ? "Saved ✓" : dirty ? `Show “${brand.statusLabels[status]}”` : "No changes"}
        </button>
      </section>

      <section className="glass p-6 md:p-8">
        <h2 className="text-[1.5rem] font-extrabold tracking-[-0.02em]">CV</h2>
        <div className="mt-6 flex items-center gap-4 rounded-2xl border border-[rgba(174,240,211,0.18)] bg-[rgba(4,30,22,0.5)] p-4">
          <div className="grid h-14 w-12 shrink-0 place-items-center rounded-md bg-[#f6fbf8] mono text-[0.8rem] font-bold text-[#0e7e70]">PDF</div>
          <div className="min-w-0 flex-1">
            <div className="mono truncate">{profile?.cvFileName ?? brand.cv.defaultFileName}</div>
            <div className="muted">{updated}</div>
          </div>
          <a href={profile?.cvUrl ?? brand.cv.defaultUrl} target="_blank" rel="noopener" className="btn btn-quiet !px-4" aria-label="Open the current CV">
            <DownloadIcon />
          </a>
        </div>
        <label className={`btn btn-amber mt-6 w-full ${uploading || uploadCv.isPending ? "pointer-events-none opacity-60" : ""}`}>
          {uploading || uploadCv.isPending ? "Uploading…" : "Upload a new PDF"}
          <input
            type="file"
            accept="application/pdf"
            className="sr-only"
            onChange={async e => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              if (file.type && file.type !== "application/pdf") {
                toast.error("Upload a PDF file");
                return;
              }
              setUploading(true);
              try {
                const base64 = await fileToBase64(file);
                await uploadCv.mutateAsync({ fileName: file.name, base64 });
              } catch {
                /* toast shown by mutation */
              } finally {
                setUploading(false);
              }
            }}
          />
        </label>
        {profile?.cvUrl && profile.cvUrl !== brand.cv.defaultUrl ? (
          <button type="button" className="btn btn-quiet mt-3 w-full" disabled={resetCv.isPending} onClick={() => resetCv.mutate()}>
            Use the sample CV again
          </button>
        ) : null}
      </section>
    </div>
  );
}
