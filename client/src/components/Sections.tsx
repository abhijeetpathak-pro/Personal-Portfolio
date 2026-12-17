import { brand } from "@shared/brand.config";
import { useInView } from "@/lib/hooks";
import { whatsapp } from "@/lib/time";
import { CallBooking } from "./CallBooking";
import { DownloadCvButton, GithubIcon, LinkedinIcon, MailIcon, PhoneIcon, WhatsappIcon } from "./site";

const TONE_CLASS: Record<string, string> = { cyan: "", amber: "tone-amber", magenta: "tone-magenta" };

export function AboutSection({ cvUrl, cvFileName, cvUpdatedAt }: { cvUrl: string; cvFileName: string; cvUpdatedAt: string | null }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const updated = cvUpdatedAt
    ? new Intl.DateTimeFormat(brand.locale, { month: "long", year: "numeric" }).format(new Date(cvUpdatedAt))
    : null;
  return (
    <section id="cv" className="section scroll-mt-4" aria-labelledby="about-title">
      <div ref={ref} className={`container-x reveal ${inView ? "is-in" : ""}`}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-20">
          <div>
            <h2 id="about-title" className="section-title max-w-[14ch]">
              {brand.about.heading}
            </h2>
            <div className="prose-site mt-8 max-w-[62ch]">
              {brand.about.paragraphs.map(p => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {brand.skills.map(group => (
                <div key={group.group}>
                  <div className="mb-3 font-bold">{group.group}</div>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map(item => (
                      <span key={item} className={`tag ${TONE_CLASS[group.tone] ?? ""}`}>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass p-6 md:p-8">
            <div className="grid grid-cols-[96px_1fr] items-center gap-6 sm:grid-cols-[120px_1fr]">
              <div className="paper" aria-hidden="true">
                <div className="head">
                  <b />
                  <i />
                </div>
                <div className="rows">
                  <span className="k" />
                  <span />
                  <span style={{ width: "80%" }} />
                  <span className="k" />
                  <span />
                  <span style={{ width: "66%" }} />
                  <span />
                </div>
              </div>
              <div className="min-w-0">
                <div className="mono break-all text-[1.05rem]">{cvFileName}</div>
                <div className="muted mt-1">1 page · PDF{updated ? ` · ${updated}` : ""}</div>
              </div>
            </div>
            <DownloadCvButton url={cvUrl} fileName={cvFileName} className="mt-7 w-full" />
            <div className="hairline my-7" />
            <ol className="flex flex-col gap-5">
              {brand.experience.map(job => (
                <li key={job.years} className="grid grid-cols-[1fr] gap-1 sm:grid-cols-[150px_1fr] sm:gap-4">
                  <span className="mono muted">{job.years}</span>
                  <span>
                    <span className="block font-bold">{job.title}</span>
                    <span className="muted">{job.org}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ContactSection() {
  const hello = `Hi ${brand.shortName}, I saw your portfolio and would like to talk about a role.`;
  const rows = [
    { href: `mailto:${brand.contact.email}`, icon: <MailIcon />, label: "Email", value: brand.contact.email, external: false },
    { href: brand.contact.linkedin, icon: <LinkedinIcon />, label: "LinkedIn", value: brand.contact.linkedin.replace(/^https?:\/\/(www\.)?/, ""), external: true },
    { href: brand.contact.github, icon: <GithubIcon />, label: "GitHub", value: brand.contact.github.replace(/^https?:\/\//, ""), external: true },
    { href: whatsapp(hello), icon: <WhatsappIcon />, label: "WhatsApp", value: brand.contact.phoneDisplay, external: true },
    { href: `tel:${brand.contact.phoneDial}`, icon: <PhoneIcon />, label: "Phone", value: brand.contact.phoneDisplay, external: false },
  ];
  return (
    <section id="call" className="section scroll-mt-4" aria-labelledby="call-title">
      <div className="container-x grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <div>
          <h2 id="call-title" className="section-title max-w-[12ch]">
            Book a <span className="whitespace-nowrap">{brand.calls.durationMinutes}&#8209;minute</span> call
          </h2>
          <ul className="mt-10 flex flex-col gap-3">
            {rows.map(r => (
              <li key={r.label}>
                <a className="link-row" href={r.href} target={r.external ? "_blank" : undefined} rel={r.external ? "noopener noreferrer" : undefined}>
                  <span className="icon">{r.icon}</span>
                  <span className="min-w-0">
                    <span className="block font-bold">{r.label}</span>
                    <span className="muted block truncate">{r.value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <CallBooking />
      </div>
    </section>
  );
}
