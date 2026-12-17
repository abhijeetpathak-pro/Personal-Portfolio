import { brand, projectTypeLabel } from "@shared/brand.config";
import { Link, useParams } from "wouter";
import { DownloadCvButton, ArrowIcon, BackIcon, ExternalIcon, GithubIcon, SiteFooter, SiteNav } from "@/components/site";
import { useInView, useMetricRun, usePageTitle, useSectionNav } from "@/lib/hooks";
import { barWidths, improvement, unitJoiner, type Result } from "@/lib/metrics";
import { trpc } from "@/lib/trpc";
import NotFound from "./NotFound";

const TAG_TONES = ["", "tone-amber", "tone-magenta"];

function ResultTile({ result, active, delay }: { result: Result; active: boolean; delay: number }) {
  const run = useMetricRun(result, `${result.label}-${active}`, delay, active);
  const widths = barWidths(result);
  const j = unitJoiner(result.unit);
  const change = improvement(result);
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-[rgba(174,240,211,0.16)] bg-[rgba(4,30,22,0.45)] p-5 md:p-6">
      <div className="mono text-[1.05rem]">{result.label}</div>
      <div className="mono flex items-baseline gap-2 text-[2.6rem] leading-none tracking-[-0.05em] text-[var(--brand-cyan)] md:text-[3.2rem]">
        <span className="tabular-nums">{active ? run.text : result.before}</span>
        {result.unit ? <span className="text-[0.55em]">{result.unit}</span> : null}
      </div>
      <div className="flex flex-col gap-2" aria-hidden="true">
        <div className="load-track !h-[10px]">
          <div className="load-bar before" style={{ width: `${widths.before}%` }} />
        </div>
        <div className="load-track !h-[10px]">
          <div className="load-bar" style={{ width: `${active ? run.width : widths.before}%` }} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="muted mono">
          was {result.before}
          {result.unit ? `${j}${result.unit}` : ""}
        </span>
        {change ? <span className="mono text-[#83f0e4]">{change}</span> : null}
      </div>
    </div>
  );
}

export default function ProjectDetail() {
  const { slug = "" } = useParams<{ slug: string }>();
  const go = useSectionNav();
  const query = trpc.portfolio.project.useQuery({ slug }, { retry: false });
  const results = useInView<HTMLDivElement>();
  usePageTitle(query.data ? `${query.data.project.title} — ${brand.name}` : null);

  if (query.error?.data?.code === "NOT_FOUND") return <NotFound />;

  const data = query.data;
  const p = data?.project;

  return (
    <div className="forest grain min-h-screen overflow-x-clip">
      <SiteNav />
      <main>
        <div className="container-x pt-6 lg:pt-10">
          <a
            href="/#projects"
            className="btn btn-quiet -ml-1"
            onClick={e => {
              e.preventDefault();
              go("projects");
            }}
          >
            <BackIcon /> All projects
          </a>
        </div>

        {!p ? (
          <div className="container-x py-24" aria-busy="true">
            <div className="h-16 w-2/3 animate-pulse rounded-2xl bg-white/5" />
            <div className="mt-6 h-8 w-1/2 animate-pulse rounded-xl bg-white/5" />
          </div>
        ) : (
          <>
            <header className="container-x pt-10 lg:pt-14">
              <div className="flex flex-wrap items-center gap-2">
                <span className="tag">{projectTypeLabel(p.type)}</span>
                <span className="tag tone-amber">{p.year}</span>
                {p.client ? <span className="tag tone-magenta">{p.client}</span> : null}
              </div>
              <h1 className="display mt-6 max-w-[18ch] text-[40px] md:text-[64px] lg:text-[84px]">{p.title}</h1>
              <p className="mt-6 max-w-[60ch] text-[1.2rem] leading-relaxed text-[#d6efe5] lg:text-[1.35rem]">{p.summary}</p>
            </header>

            <section className="container-x mt-10 lg:mt-14" aria-label="Results">
              <div ref={results.ref} className="glass p-4 md:p-6">
                <div className={`grid gap-4 ${p.results.length >= 3 ? "md:grid-cols-3" : p.results.length === 2 ? "md:grid-cols-2" : ""}`}>
                  {p.results.map((r, i) => (
                    <ResultTile key={r.label} result={r} active={results.inView} delay={250 + i * 180} />
                  ))}
                </div>
              </div>
            </section>

            <div className="container-x mt-10 lg:mt-14">
              <div className="overflow-hidden rounded-[24px] border border-[var(--edge)] bg-[#072a20] shadow-[0_29px_45px_rgba(3,44,31,0.3)]">
                <img src={p.coverImage} alt={`${p.title} screen`} className="block aspect-[16/10] w-full object-cover" />
              </div>
            </div>

            <div className="container-x section !pt-14 lg:!pt-20">
              <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-20">
                <aside className="flex flex-col gap-8 lg:sticky lg:top-8 lg:self-start">
                  {p.role ? (
                    <div>
                      <div className="eyebrow">Role</div>
                      <div className="mt-2 text-[1.15rem] font-bold">{p.role}</div>
                    </div>
                  ) : null}
                  {p.stack.length ? (
                    <div>
                      <div className="eyebrow">Stack</div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {p.stack.map((s, i) => (
                          <span key={s} className={`tag ${TAG_TONES[i % 3]}`}>
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <div className="flex flex-col gap-3">
                    {p.repoUrl ? (
                      <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-cyan w-full">
                        <GithubIcon /> View the code
                      </a>
                    ) : null}
                    {p.liveUrl ? (
                      <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-quiet w-full">
                        <ExternalIcon /> Live site
                      </a>
                    ) : null}
                  </div>
                </aside>

                <article className="flex min-w-0 flex-col gap-14">
                  {p.background ? (
                    <section>
                      <h2 className="text-[1.8rem] font-extrabold tracking-[-0.03em] md:text-[2.2rem]">Background</h2>
                      <div className="prose-site mt-4 max-w-[66ch]">
                        <p>{p.background}</p>
                      </div>
                    </section>
                  ) : null}
                  {p.roleDetail ? (
                    <section>
                      <h2 className="text-[1.8rem] font-extrabold tracking-[-0.03em] md:text-[2.2rem]">My role</h2>
                      <div className="prose-site mt-4 max-w-[66ch]">
                        <p>{p.roleDetail}</p>
                      </div>
                    </section>
                  ) : null}
                  {p.changes.length ? (
                    <section>
                      <h2 className="text-[1.8rem] font-extrabold tracking-[-0.03em] md:text-[2.2rem]">What changed</h2>
                      <ol className="mt-6 flex flex-col gap-3">
                        {p.changes.map((c, i) => (
                          <li key={c} className="glass-soft flex items-start gap-4 px-5 py-4">
                            <span className="mono shrink-0 text-[var(--brand-amber)]">{String(i + 1).padStart(2, "0")}</span>
                            <span className="text-[1.05rem] leading-relaxed">{c}</span>
                          </li>
                        ))}
                      </ol>
                    </section>
                  ) : null}
                  {p.process.length ? (
                    <section>
                      <h2 className="text-[1.8rem] font-extrabold tracking-[-0.03em] md:text-[2.2rem]">Process</h2>
                      <div className="mt-6 flex flex-col gap-10">
                        {p.process.map((step, i) => (
                          <figure key={`${step.image}-${i}`}>
                            <div className="overflow-hidden rounded-[20px] border border-[rgba(174,240,211,0.2)] bg-[#072a20]">
                              <img src={step.image} alt={step.caption || `Process image ${i + 1}`} loading="lazy" className="block aspect-[16/10] w-full object-cover" />
                            </div>
                            {step.caption ? (
                              <figcaption className="mt-4 flex gap-3 text-[1.05rem] text-[#d6efe5]">
                                <span className="mono text-[var(--brand-cyan)]">{String(i + 1).padStart(2, "0")}</span>
                                {step.caption}
                              </figcaption>
                            ) : null}
                          </figure>
                        ))}
                      </div>
                    </section>
                  ) : null}
                </article>
              </div>
            </div>

            <section className="container-x pb-16" aria-label="Next steps">
              <div className="glass grid gap-6 p-6 md:p-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                <h2 className="section-title !text-[32px] md:!text-[48px]">Hiring for a role like this?</h2>
                <div className="flex flex-col gap-3 sm:flex-row">
                  {data ? <DownloadCvButton url={data.cvUrl} fileName={data.cvFileName} /> : null}
                  <a
                    href="/#call"
                    className="btn btn-quiet"
                    onClick={e => {
                      e.preventDefault();
                      go("call");
                    }}
                  >
                    Book a {brand.calls.durationMinutes}-min call
                  </a>
                </div>
              </div>
            </section>

            {data?.next ? (
              <section className="container-x pb-24" aria-label="Next project">
                <Link href={`/work/${data.next.slug}`} className="project-card glass-soft grid overflow-hidden md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                  <div className="overflow-hidden">
                    <img src={data.next.coverImage} alt="" loading="lazy" className="cover block aspect-[16/10] h-full w-full object-cover" />
                  </div>
                  <div className="flex flex-col justify-center gap-4 p-6 md:p-10">
                    <span className="eyebrow">Next project</span>
                    <span className="text-[1.8rem] font-extrabold leading-tight tracking-[-0.03em] md:text-[2.4rem]">{data.next.title}</span>
                    <span className="text-[1.05rem] text-[#d6efe5]">{data.next.summary}</span>
                    <span className="btn btn-cyan mt-2 self-start">
                      Open <ArrowIcon />
                    </span>
                  </div>
                </Link>
              </section>
            ) : null}
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
