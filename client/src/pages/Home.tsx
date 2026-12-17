import { Link } from "wouter";
import { ContactForm } from "@/components/ContactForm";
import { person, experience, projects, skillProfiles, certificates, certificateScanCount } from "@/data/portfolio";

function SectionHeading({ eyebrow, title, note }: { eyebrow: string; title: string; note?: string }) {
  return <div className="section-heading"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{note ? <p>{note}</p> : null}</div>;
}

export default function HomePage() {
  document.title = `${person.name} — Digital Marketing & Growth`;
  return (
    <>
      <section className="hero container">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot" /> DIGITAL MARKETING · FARIDABAD, INDIA</div>
          <h1>Make every digital touchpoint <em>work harder.</em></h1>
          <p className="hero-intro">I'm {person.name}, a digital marketing professional and growth strategist connecting technical web management with creative marketing. I build brands online through SEO, WordPress, paid campaigns and thoughtful content.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#work">Explore my work <span aria-hidden="true">↓</span></a>
            <a className="button button-secondary" href={person.resume} download="ABHIJEET-PATHAK-CV.pdf">Download resume <span aria-hidden="true">↗</span></a>
          </div>
          <div className="hero-footnote"><span>{person.experience} in digital growth</span><span className="footnote-separator" /><span>{person.location}</span></div>
        </div>
        <div className="growth-panel" aria-label="Portfolio highlights">
          <div className="panel-top"><span className="panel-kicker">GROWTH SNAPSHOT</span><span className="panel-indicator">RESUME VERIFIED</span></div>
          <div className="panel-metric"><strong>{person.impact}</strong><span>reported increase<br />in site performance</span></div>
          <div className="panel-rule" />
          <div className="panel-channel"><span className="channel-icon">01</span><span><b>Search & content</b><small>SEO · blog strategy · local search</small></span><i>↗</i></div>
          <div className="panel-channel"><span className="channel-icon amber">02</span><span><b>Paid growth</b><small>Meta Ads · Google Ads · lead generation</small></span><i>↗</i></div>
          <div className="panel-channel"><span className="channel-icon pink">03</span><span><b>Web experience</b><small>WordPress · performance · UX</small></span><i>↗</i></div>
          <div className="panel-foot"><span>Digital presence, end to end.</span><span>AP / 01</span></div>
        </div>
      </section>

      <section className="proof-strip container" aria-label="Career highlights">
        <div><strong>3.3+</strong><span>years of experience, as stated in resume</span></div>
        <div><strong>40%</strong><span>site-performance increase reported at Witqualis</span></div>
        <div><strong>{certificateScanCount}</strong><span>certificates with supplied scan previews</span></div>
      </section>

      <section id="work" className="section container">
        <div className="section-heading-row"><SectionHeading eyebrow="SELECTED WORK" title="Strategy meets execution." note="Six selected projects across digital growth, web development and Java practice." /><Link className="button button-secondary" href="/projects">View all projects <span aria-hidden="true">↗</span></Link></div>
        <div className="project-grid">
          {projects.slice(0, 6).map((project, index) => (
            <article className={`project-card project-tone-${index % 3}`} key={project.title}>
              <div className="project-index">0{index + 1}<span>{project.category}</span></div>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <div className="chip-row">{project.technologies.slice(0, 4).map(tag => <span className="chip" key={tag}>{tag}</span>)}</div>
              <a className="text-link" href={project.url} target="_blank" rel="noreferrer">{project.urlLabel}<span aria-hidden="true"> ↗</span></a>
            </article>
          ))}
        </div>
      </section>

      <section id="experience" className="section section-tinted">
        <div className="container">
          <SectionHeading eyebrow="EXPERIENCE" title="Building growth with teams." note="Roles and client work, as listed in the resume." />
          <div className="timeline">
            {experience.map((item, index) => (
              <article className="timeline-item" key={item.company}>
                <div className="timeline-marker">0{index + 1}</div>
                <div className="timeline-content">
                  <div className="timeline-top"><h3>{item.company}</h3><span>{item.dates}</span></div>
                  <div className="timeline-role">{item.title}</div>
                  <p>{item.description}</p>
                  <div className="chip-row">{item.focus.map(tag => <span className="chip" key={tag}>{tag}</span>)}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="skills" className="section container">
        <div className="section-heading-row"><SectionHeading eyebrow="CORE SKILLS" title="Six ways I create momentum." note="Six resume-backed skills, with current Java learning shown separately below." /><Link className="button button-secondary" href="/skills">View all skills <span aria-hidden="true">↗</span></Link></div>
        <div className="skill-grid">
          {skillProfiles.slice(0, 6).map((skill, index) => (
            <Link href="/skills" className="skill-card" key={skill.slug}>
              <span className="skill-count">0{index + 1} / {skill.group}</span>
              <h3>{skill.name}</h3>
              <p>{skill.short}</p>
              <span className="card-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
        <div className="learning-note"><span className="learning-label">IN PROGRESS</span><p><strong>Currently learning Java at DUCAT Institute, Faridabad branch.</strong> Training and projects are shown as learning experience.</p><Link href="/skills">View skill details ↗</Link></div>
      </section>

      <section id="certificates" className="section container section-compact">
        <div className="section-heading-row"><SectionHeading eyebrow="CONTINUOUS LEARNING" title="Certificates & courses." note={`All ${certificateScanCount} supplied certificate scans appear in the full gallery; each card opens its original PDF.`} /><Link className="button button-secondary" href="/certificates">View all certificates <span aria-hidden="true">↗</span></Link></div>
        <div className="certificate-preview-grid">
          {certificates.slice(0, 3).map(item => (
            <Link href={`/certificates/${item.slug}`} className="certificate-preview" key={item.slug}>
              <img className="certificate-preview-scan" src={item.image} alt="" loading="lazy" decoding="async" />
              <span><b>{item.title}</b><small>{item.issuer}{"newlyAdded" in item && item.newlyAdded ? " · NEW" : ""}</small></span>
              <span className="card-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section id="contact" className="section contact-section">
        <div className="container contact-layout">
          <div className="contact-copy"><span className="eyebrow">LET'S CONNECT</span><h2>Have a growth challenge in mind?</h2><p>Tell me a little about what you're building. I'll get back to you at the email address you provide.</p><div className="contact-direct"><a href={`mailto:${person.email}`}>{person.email} ↗</a><a href={`tel:${person.phoneDial}`}>{person.phone}</a><a href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a></div></div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
