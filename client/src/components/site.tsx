import { brand, type StatusKey } from "@shared/brand.config";
import { useState, type SVGProps } from "react";
import { Link } from "wouter";
import { useSectionNav } from "@/lib/hooks";

/* ------------------------------------------------------------ icons */

type IconProps = SVGProps<SVGSVGElement>;

export const DownloadIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
  </svg>
);

export const GithubIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
);

export const LinkedinIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.06c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5.02c0-1.2-.02-2.74-1.67-2.74-1.67 0-1.93 1.3-1.93 2.65V21h-4V9.75Z" />
  </svg>
);

export const WhatsappIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.17-1.5A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.07.89.9-3-.2-.31a8.2 8.2 0 1 1 6.87 3.75Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.16-.29.18-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.7-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.31c-.23.25-.86.84-.86 2.04s.88 2.37 1 2.53c.12.17 1.73 2.64 4.2 3.7.59.26 1.05.41 1.4.52.6.19 1.13.16 1.56.1.47-.07 1.46-.6 1.66-1.18.21-.58.21-1.07.15-1.18-.06-.1-.22-.16-.47-.29Z" />
  </svg>
);

export const MailIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);

export const PhoneIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d="M5 3h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 7.3 7.3l1.4-2.2L21 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" />
  </svg>
);

export const ArrowIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
);

export const BackIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d="M19 12H5m6 6-6-6 6-6" />
  </svg>
);

export const ExternalIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <path d="M14 4h6v6m0-6-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);

export const CalendarIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <rect x="3" y="5" width="18" height="16" rx="2.5" />
    <path d="M3 10h18M8 3v4m8-4v4" />
  </svg>
);

/* ------------------------------------------------------------ brand */

export function Wordmark({ className = "wordmark" }: { className?: string }) {
  if (brand.logo.wordmark) return <img src={brand.logo.wordmark} alt={brand.name} className={className} />;
  return <span className="wordmark-text">{brand.name}</span>;
}

export function StatusPill({ status, className = "" }: { status: StatusKey; className?: string }) {
  const tone = status === "freelance" ? "is-freelance" : status === "closed" ? "is-closed" : "";
  return <span className={`status-pill ${tone} ${className}`.trim()}>{brand.statusLabels[status]}</span>;
}

/* ------------------------------------------------------------ nav */

export function SiteNav() {
  const go = useSectionNav();
  return (
    <header className="site-nav">
      <nav className="site-nav-inner" aria-label="Main">
        <Link href="/" className="mr-auto flex min-h-[56px] items-center" aria-label={`${brand.name}, home`}>
          <Wordmark />
        </Link>
        <a
          href="/#projects"
          className="nav-link"
          onClick={e => {
            e.preventDefault();
            go("projects");
          }}
        >
          Projects
        </a>
        <a href={`mailto:${brand.contact.email}`} className="btn btn-ghost nav-pill">
          Email me
        </a>
      </nav>
    </header>
  );
}

/* ------------------------------------------------------------ CV button */

export function DownloadCvButton({
  url,
  fileName,
  className = "",
  label = "Download CV",
}: {
  url: string;
  fileName: string;
  className?: string;
  label?: string;
}) {
  const [done, setDone] = useState(false);
  return (
    <a
      href={url}
      download={fileName}
      target="_blank"
      rel="noopener"
      className={`btn btn-amber ${done ? "is-done" : ""} ${className}`.trim()}
      onClick={() => setDone(true)}
    >
      {done ? (
        <>Downloaded ✓</>
      ) : (
        <>
          <DownloadIcon />
          {label}
        </>
      )}
    </a>
  );
}

/* ------------------------------------------------------------ footer */

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative border-t border-[var(--hairline)]">
      <div className="container-x flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <img src={brand.logo.mark} alt="" className="h-12 w-12" />
          <div>
            <div className="font-bold">{brand.name}</div>
            <div className="muted">
              {brand.role} · {brand.city}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a className="btn btn-quiet" href={`mailto:${brand.contact.email}`}>
            <MailIcon /> Email
          </a>
          <a className="btn btn-quiet" href={brand.contact.linkedin} target="_blank" rel="noopener noreferrer">
            <LinkedinIcon /> LinkedIn
          </a>
          <a className="btn btn-quiet" href={brand.contact.github} target="_blank" rel="noopener noreferrer">
            <GithubIcon /> GitHub
          </a>
        </div>
      </div>
      <div className="container-x pb-10 muted">© {year} {brand.name}</div>
    </footer>
  );
}
