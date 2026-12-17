import { brand, type StatusKey } from "@shared/brand.config";
import { useState } from "react";
import { Link } from "wouter";
import { useMetricRun } from "@/lib/hooks";
import { improvement } from "@/lib/metrics";
import type { PublicProject } from "@/lib/types";
import { DownloadCvButton, StatusPill } from "./site";

type Bar = [tone: "cyan" | "amber" | "magenta" | "dim", width: number];
type Line = [indent: number, bars: Bar[]];

/** Abstract "code" per tab. Widths are in cover pixels of a 372px column. */
const PATTERNS: Line[][] = [
  [
    [0, [["magenta", 53], ["cyan", 132], ["amber", 39]]],
    [1, [["amber", 76], ["cyan", 149]]],
    [2, [["magenta", 48], ["dim", 161]]],
    [2, [["cyan", 103], ["amber", 82]]],
    [1, [["magenta", 68], ["cyan", 113], ["dim", 34]]],
  ],
  [
    [0, [["amber", 64], ["cyan", 98], ["magenta", 44]]],
    [1, [["cyan", 120], ["dim", 90]]],
    [2, [["magenta", 58], ["cyan", 140]]],
    [1, [["amber", 92], ["dim", 70]]],
    [0, [["cyan", 84], ["magenta", 52], ["amber", 40]]],
  ],
  [
    [0, [["cyan", 72], ["amber", 110]]],
    [1, [["magenta", 46], ["cyan", 128], ["dim", 40]]],
    [2, [["amber", 88], ["cyan", 96]]],
    [2, [["dim", 150], ["magenta", 36]]],
    [1, [["cyan", 104], ["amber", 60]]],
  ],
];

const TAG_TONES = ["", "tone-amber", "tone-magenta"];

function CodeBars({ pattern }: { pattern: Line[] }) {
  return (
    <div className="code-bars ed-code" aria-hidden="true">
      {pattern.map(([indent, bars], i) => (
        <div className="line" key={i} style={{ paddingLeft: `${(indent * 32 * 100) / 372}%` }}>
          {[0, 1, 2].map(j => {
            const bar = bars[j];
            return (
              <i
                key={j}
                className={bar && bar[0] !== "cyan" ? bar[0] : undefined}
                style={{ width: bar ? `${(bar[1] * 100) / 372}%` : 0, display: bar ? undefined : "none" }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function HeroEditor({
  projects,
  status,
  cvUrl,
  cvFileName,
}: {
  projects: PublicProject[];
  status: StatusKey;
  cvUrl: string;
  cvFileName: string;
}) {
  const featured = projects.filter(p => p.featured);
  const tabs = (featured.length ? featured : projects).slice(0, 3);
  const [index, setIndex] = useState(0);
  const [touched, setTouched] = useState(false);
  const current = tabs[Math.min(index, tabs.length - 1)];
  const result = current?.results[0];
  const run = useMetricRun(result, `${current?.id ?? "none"}`, touched ? 120 : 650);
  const unit = result?.unit ?? "";
  const change = result ? improvement(result) : "";

  return (
    <section className="editor glass anim-panel" aria-label="Selected projects and CV" style={{ ["--d" as string]: "0.9s" }}>
      <div className="ed">
        <div className="ed-tabs no-scrollbar" role="tablist" aria-label="Projects">
          {tabs.map((p, i) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              className="tab"
              aria-selected={i === index}
              onClick={() => {
                setTouched(true);
                setIndex(i);
              }}
            >
              {p.tabLabel}
            </button>
          ))}
        </div>
        <StatusPill status={status} className="ed-status" />
        <div className="ed-rule" aria-hidden="true" />
        <CodeBars pattern={PATTERNS[index % PATTERNS.length]} />
        <div className="ed-metric" role="tabpanel">
          {current && result ? (
            <Link href={`/work/${current.slug}`} className="ed-metric-link" aria-label={`${current.title}: ${result.label} ${result.before} to ${result.after}${unit}`}>
              <div className="metric-label">{result.label}</div>
              <div className="metric-value" aria-hidden="true">
                <span>{run.text}</span>
                {unit ? <span className="unit">{unit}</span> : null}
              </div>
              <div className="load-track" aria-hidden="true">
                <div className="load-bar" style={{ width: `${run.width}%` }} />
              </div>
              {change ? <div className="metric-change">{run.done ? change : " "}</div> : null}
            </Link>
          ) : null}
        </div>
        <div className="ed-stack">
          {(current?.stack ?? []).slice(0, 3).map((s, i) => (
            <span key={s} className={`tag ${TAG_TONES[i % 3]}`}>
              {s}
            </span>
          ))}
        </div>
        <DownloadCvButton url={cvUrl} fileName={cvFileName} className="ed-cta" />
      </div>
    </section>
  );
}

export function Hero({
  projects,
  status,
  cvUrl,
  cvFileName,
}: {
  projects: PublicProject[];
  status: StatusKey;
  cvUrl: string;
  cvFileName: string;
}) {
  const { lineOne, lineTwo } = brand.hero;
  return (
    <section className="hero" aria-labelledby="hero-title">
      <h1 id="hero-title" className="hero-title display">
        <span className="line anim-rise" style={{ ["--d" as string]: "0.12s" }}>
          {lineOne.before}
          <em>{lineOne.accent}</em>
          {lineOne.after}
        </span>
        <span className="line anim-rise" style={{ ["--d" as string]: "0.23s" }}>
          {lineTwo}
        </span>
      </h1>
      <p className="hero-meta anim-rise" style={{ ["--d" as string]: "0.34s" }}>
        <span>{brand.role}</span>
        <span className="sep" aria-hidden="true" />
        <span>{brand.city}</span>
      </p>
      <div className="hero-portrait anim-rise" style={{ ["--d" as string]: "0.1s" }}>
        <img src={brand.portrait.src} alt={brand.portrait.alt} fetchPriority="high" />
      </div>
      <div className="hero-panel">
        <div className="syntax-light anim-panel" aria-hidden="true" style={{ ["--d" as string]: "0.9s" }}>
          <div className="blob cyan" />
          <div className="blob amber" />
          <div className="blob magenta" />
        </div>
        <HeroEditor projects={projects} status={status} cvUrl={cvUrl} cvFileName={cvFileName} />
      </div>
    </section>
  );
}
