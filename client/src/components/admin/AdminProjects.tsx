import { brand, projectTypeLabel } from "@shared/brand.config";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";
import { fileToBase64 } from "@/lib/hooks";
import { trpc } from "@/lib/trpc";
import type { AdminProject } from "@/lib/types";

type ResultRow = { label: string; before: string; after: string; unit: string; better: "lower" | "higher" };
type ProcessRow = { image: string; caption: string };

type Draft = {
  id?: number;
  title: string;
  tabLabel: string;
  type: string;
  client: string;
  year: number;
  role: string;
  summary: string;
  background: string;
  roleDetail: string;
  changesText: string;
  process: ProcessRow[];
  results: ResultRow[];
  stackText: string;
  coverImage: string;
  repoUrl: string;
  liveUrl: string;
  featured: boolean;
  visible: boolean;
};

const blankDraft = (): Draft => ({
  title: "",
  tabLabel: "",
  type: brand.projectTypes[0].id,
  client: "",
  year: new Date().getFullYear(),
  role: "",
  summary: "",
  background: "",
  roleDetail: "",
  changesText: "",
  process: [],
  results: [{ label: "Load time", before: "", after: "", unit: "s", better: "lower" }],
  stackText: "",
  coverImage: "",
  repoUrl: "",
  liveUrl: "",
  featured: false,
  visible: true,
});

const toDraft = (p: AdminProject): Draft => ({
  id: p.id,
  title: p.title,
  tabLabel: p.tabLabel,
  type: p.type,
  client: p.client,
  year: p.year,
  role: p.role,
  summary: p.summary,
  background: p.background,
  roleDetail: p.roleDetail,
  changesText: p.changes.join("\n"),
  process: p.process.map(x => ({ ...x })),
  results: p.results.map(x => ({ ...x })),
  stackText: p.stack.join(", "),
  coverImage: p.coverImage,
  repoUrl: p.repoUrl,
  liveUrl: p.liveUrl,
  featured: p.featured,
  visible: p.visible,
});

function ImageField({ value, onChange, label }: { value: string; onChange: (url: string) => void; label: string }) {
  const upload = trpc.admin.uploadImage.useMutation();
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <span className="field-label">{label}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-[rgba(174,240,211,0.2)] bg-[#072a20] sm:w-[200px]">
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : null}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <label className={`btn btn-quiet w-full ${busy ? "pointer-events-none opacity-60" : ""}`}>
            {busy ? "Uploading…" : value ? "Replace image" : "Upload image"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              onChange={async e => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setBusy(true);
                try {
                  const base64 = await fileToBase64(file);
                  const type = (["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type) ? file.type : "image/png") as
                    | "image/png"
                    | "image/jpeg"
                    | "image/webp"
                    | "image/gif";
                  const { url } = await upload.mutateAsync({ fileName: `${Date.now()}-${file.name}`, contentType: type, base64 });
                  onChange(url);
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : "Upload failed");
                } finally {
                  setBusy(false);
                }
              }}
            />
          </label>
          <input className="field" value={value} onChange={e => onChange(e.target.value)} placeholder="/work/my-project.webp" aria-label={`${label} path`} />
        </div>
      </div>
    </div>
  );
}

function Editor({ initial, onClose }: { initial: Draft; onClose: () => void }) {
  const utils = trpc.useUtils();
  const [d, setD] = useState<Draft>(initial);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD(x => ({ ...x, [k]: v }));
  const save = trpc.admin.saveProject.useMutation({
    onSuccess: () => {
      toast.success("Saved");
      utils.admin.overview.invalidate();
      utils.portfolio.home.invalidate();
      onClose();
    },
    onError: e => {
      let msg = e.message;
      try {
        const parsed = JSON.parse(e.message);
        if (Array.isArray(parsed) && parsed[0]?.message) msg = `${parsed[0].path?.join(".") ?? ""}: ${parsed[0].message}`;
      } catch {
        /* plain message */
      }
      toast.error(msg);
    },
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    save.mutate({
      id: d.id,
      title: d.title,
      tabLabel: d.tabLabel || d.title.split(" ").slice(-1)[0] || d.title,
      type: d.type,
      client: d.client,
      year: Number(d.year) || new Date().getFullYear(),
      role: d.role,
      summary: d.summary,
      background: d.background,
      roleDetail: d.roleDetail,
      changes: d.changesText.split("\n").map(s => s.trim()).filter(Boolean),
      process: d.process.filter(p => p.image.trim()),
      results: d.results.filter(r => r.label.trim() && r.before.trim() && r.after.trim()),
      stack: d.stackText.split(",").map(s => s.trim()).filter(Boolean),
      coverImage: d.coverImage,
      repoUrl: d.repoUrl,
      liveUrl: d.liveUrl,
      featured: d.featured,
      visible: d.visible,
    });
  };

  return (
    <form onSubmit={submit} className="glass flex flex-col gap-6 p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[1.6rem] font-extrabold tracking-[-0.02em]">{d.id ? "Edit project" : "New project"}</h2>
        <button type="button" className="btn btn-quiet" onClick={onClose}>
          Close
        </button>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
        <label className="block md:col-span-2">
          <span className="field-label">Title</span>
          <input className="field" required minLength={2} value={d.title} onChange={e => set("title", e.target.value)} />
        </label>
        <label className="block">
          <span className="field-label">Short tab name (hero)</span>
          <input className="field" maxLength={40} value={d.tabLabel} onChange={e => set("tabLabel", e.target.value)} placeholder="Checkout" />
        </label>
        <label className="block">
          <span className="field-label">Type</span>
          <select className="field" value={d.type} onChange={e => set("type", e.target.value)}>
            {brand.projectTypes.map(t => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="field-label">Client or company</span>
          <input className="field" value={d.client} onChange={e => set("client", e.target.value)} />
        </label>
        <label className="block">
          <span className="field-label">Year</span>
          <input className="field" type="number" min={1990} max={2100} value={d.year} onChange={e => set("year", Number(e.target.value))} />
        </label>
        <label className="block md:col-span-2">
          <span className="field-label">Your role</span>
          <input className="field" value={d.role} onChange={e => set("role", e.target.value)} placeholder="Lead front-end engineer" />
        </label>
        <label className="block md:col-span-2">
          <span className="field-label">What changed (card text)</span>
          <textarea className="field" required minLength={10} rows={3} value={d.summary} onChange={e => set("summary", e.target.value)} />
        </label>
        <label className="block md:col-span-2">
          <span className="field-label">Background</span>
          <textarea className="field" rows={4} value={d.background} onChange={e => set("background", e.target.value)} />
        </label>
        <label className="block md:col-span-2">
          <span className="field-label">My role in detail</span>
          <textarea className="field" rows={4} value={d.roleDetail} onChange={e => set("roleDetail", e.target.value)} />
        </label>
        <label className="block md:col-span-2">
          <span className="field-label">Changes, one per line</span>
          <textarea className="field" rows={4} value={d.changesText} onChange={e => set("changesText", e.target.value)} />
        </label>
        <label className="block md:col-span-2">
          <span className="field-label">Stack, separated by commas</span>
          <input className="field" value={d.stackText} onChange={e => set("stackText", e.target.value)} placeholder="React, Node, Postgres" />
        </label>
      </div>

      <section className="flex flex-col gap-3">
        <div className="field-label !mb-0">Result numbers</div>
        {d.results.map((r, i) => {
          const patch = (k: keyof typeof r, v: string) => set("results", d.results.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
          return (
            <div key={i} className="grid grid-cols-2 items-end gap-3 rounded-2xl border border-[rgba(174,240,211,0.16)] p-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(200px,1.4fr)_auto]">
              <label className="col-span-2 block lg:col-span-1">
                <span className="field-label">Label</span>
                <input className="field" placeholder="Load time" value={r.label} onChange={e => patch("label", e.target.value)} />
              </label>
              <label className="block">
                <span className="field-label">Before</span>
                <input className="field" placeholder="2.4" value={r.before} onChange={e => patch("before", e.target.value)} />
              </label>
              <label className="block">
                <span className="field-label">After</span>
                <input className="field" placeholder="0.6" value={r.after} onChange={e => patch("after", e.target.value)} />
              </label>
              <label className="block">
                <span className="field-label">Unit</span>
                <input className="field" placeholder="s" value={r.unit} onChange={e => patch("unit", e.target.value)} />
              </label>
              <label className="block">
                <span className="field-label">Better when</span>
                <select className="field" value={r.better} onChange={e => patch("better", e.target.value)}>
                  <option value="lower">Lower</option>
                  <option value="higher">Higher</option>
                </select>
              </label>
              <button type="button" className="btn btn-danger col-span-2 lg:col-span-1" disabled={d.results.length <= 1} onClick={() => set("results", d.results.filter((_, j) => j !== i))}>
                Remove
              </button>
            </div>
          );
        })}
        {d.results.length < 6 ? (
          <button type="button" className="btn btn-quiet self-start" onClick={() => set("results", [...d.results, { label: "", before: "", after: "", unit: "", better: "lower" }])}>
            Add a number
          </button>
        ) : null}
      </section>

      <ImageField label="Cover image" value={d.coverImage} onChange={v => set("coverImage", v)} />

      <section className="flex flex-col gap-4">
        <div className="field-label !mb-0">Process images</div>
        {d.process.map((p, i) => (
          <div key={i} className="flex flex-col gap-3 rounded-2xl border border-[rgba(174,240,211,0.16)] p-4">
            <ImageField label={`Image ${i + 1}`} value={p.image} onChange={v => set("process", d.process.map((x, j) => (j === i ? { ...x, image: v } : x)))} />
            <input className="field" placeholder="Caption" value={p.caption} onChange={e => set("process", d.process.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))} aria-label="Caption" />
            <button type="button" className="btn btn-danger self-start" onClick={() => set("process", d.process.filter((_, j) => j !== i))}>
              Remove image
            </button>
          </div>
        ))}
        {d.process.length < 8 ? (
          <button type="button" className="btn btn-quiet self-start" onClick={() => set("process", [...d.process, { image: "", caption: "" }])}>
            Add a process image
          </button>
        ) : null}
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
        <label className="block">
          <span className="field-label">Code repository link</span>
          <input className="field" value={d.repoUrl} onChange={e => set("repoUrl", e.target.value)} placeholder="https://github.com/…" />
        </label>
        <label className="block">
          <span className="field-label">Live site link</span>
          <input className="field" value={d.liveUrl} onChange={e => set("liveUrl", e.target.value)} placeholder="https://" />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="tab" aria-pressed={d.visible} onClick={() => set("visible", !d.visible)}>
          {d.visible ? "Shown on site" : "Hidden"}
        </button>
        <button type="button" className="tab" aria-pressed={d.featured} onClick={() => set("featured", !d.featured)}>
          {d.featured ? "In hero tabs" : "Not in hero"}
        </button>
      </div>

      <button type="submit" className="btn btn-amber w-full" disabled={save.isPending || !d.coverImage || d.title.trim().length < 2}>
        {save.isPending ? "Saving…" : !d.coverImage ? "Add a cover image to save" : d.id ? "Save changes" : "Add project"}
      </button>
    </form>
  );
}

function Row({ p, index, total, onMove, onEdit }: { p: AdminProject; index: number; total: number; onMove: (dir: -1 | 1) => void; onEdit: () => void }) {
  const utils = trpc.useUtils();
  const [arm, setArm] = useState(false);
  const refresh = () => {
    utils.admin.overview.invalidate();
    utils.portfolio.home.invalidate();
  };
  const toggle = trpc.admin.toggleProject.useMutation({ onSuccess: refresh, onError: e => toast.error(e.message) });
  const del = trpc.admin.deleteProject.useMutation({
    onSuccess: () => {
      toast.success("Project deleted");
      refresh();
    },
    onError: e => toast.error(e.message),
  });

  return (
    <li className={`glass-soft flex flex-col gap-4 p-4 md:flex-row md:items-center md:p-5 ${p.visible ? "" : "opacity-70"}`}>
      <div className="flex items-center gap-4 md:flex-1">
        <div className="flex flex-col gap-1">
          <button type="button" className="tab !min-h-[56px] !px-4" disabled={index === 0} onClick={() => onMove(-1)} aria-label={`Move ${p.title} up`}>
            ↑
          </button>
          <button type="button" className="tab !min-h-[56px] !px-4" disabled={index === total - 1} onClick={() => onMove(1)} aria-label={`Move ${p.title} down`}>
            ↓
          </button>
        </div>
        <img src={p.coverImage} alt="" className="hidden aspect-[16/10] w-[150px] rounded-xl object-cover sm:block" />
        <div className="min-w-0">
          <div className="text-[1.2rem] font-bold">{p.title}</div>
          <div className="muted">
            {projectTypeLabel(p.type)} · {p.year}
          </div>
          <Link href={`/work/${p.slug}`} className="mono text-[var(--brand-cyan)] underline-offset-4 hover:underline">
            /work/{p.slug}
          </Link>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="tab" aria-pressed={p.visible} onClick={() => toggle.mutate({ id: p.id, visible: !p.visible })}>
          {p.visible ? "Shown" : "Hidden"}
        </button>
        <button type="button" className="tab" aria-pressed={p.featured} onClick={() => toggle.mutate({ id: p.id, featured: !p.featured })}>
          {p.featured ? "In hero" : "Not in hero"}
        </button>
        <button type="button" className="btn btn-quiet" onClick={onEdit}>
          Edit
        </button>
        <button
          type="button"
          className="btn btn-danger"
          disabled={del.isPending}
          onBlur={() => setArm(false)}
          onClick={() => (arm ? del.mutate({ id: p.id }) : setArm(true))}
        >
          {del.isPending ? "Deleting…" : arm ? "Tap again to delete" : "Delete"}
        </button>
      </div>
    </li>
  );
}

export function AdminProjects({ projects }: { projects: AdminProject[] }) {
  const utils = trpc.useUtils();
  const [editing, setEditing] = useState<Draft | null>(null);
  const reorder = trpc.admin.reorderProjects.useMutation({
    onSuccess: () => {
      utils.admin.overview.invalidate();
      utils.portfolio.home.invalidate();
    },
    onError: e => toast.error(e.message),
  });

  const move = (index: number, dir: -1 | 1) => {
    const ids = projects.map(p => p.id);
    const j = index + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[index], ids[j]] = [ids[j], ids[index]];
    utils.admin.overview.setData(undefined, old =>
      old ? { ...old, projects: ids.map(id => old.projects.find(p => p.id === id)!).filter(Boolean) } : old,
    );
    reorder.mutate({ ids });
  };

  if (editing) return <Editor key={editing.id ?? "new"} initial={editing} onClose={() => setEditing(null)} />;

  const featuredCount = projects.filter(p => p.featured && p.visible).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="muted">
          {projects.filter(p => p.visible).length} shown · {Math.min(featuredCount, 3)} of 3 hero tabs
        </div>
        <button type="button" className="btn btn-amber" onClick={() => setEditing(blankDraft())}>
          Add project
        </button>
      </div>
      <ul className="flex flex-col gap-3">
        {projects.map((p, i) => (
          <Row key={p.id} p={p} index={i} total={projects.length} onMove={dir => move(i, dir)} onEdit={() => setEditing(toDraft(p))} />
        ))}
      </ul>
    </div>
  );
}
