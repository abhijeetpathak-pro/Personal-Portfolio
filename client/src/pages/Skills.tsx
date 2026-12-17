import { Link } from "wouter";
import { skillProfiles } from "@/data/portfolio";

export default function SkillsPage() {
  document.title = "Skills — Abhijeet Pathak";
  const groups = [...new Set(skillProfiles.map(skill => skill.group))];
  return (
    <div className="inner-page container">
      <div className="page-intro"><span className="eyebrow">SKILLS & EVIDENCE</span><h1>Skills built through <em>real work.</em></h1><p>Profiles distinguish resume-backed experience from current learning. Results are shown only where the resume provides them; in-progress study is labeled clearly.</p><Link className="back-link" href="/">← Back to portfolio</Link></div>
      <div className="skill-groups">
        {groups.map(group => (
          <section className="skill-group" key={group}>
            <div className="group-label">{group}</div>
            <div className="skill-detail-grid">
              {skillProfiles.filter(skill => skill.group === group).map((skill, index) => (
                <article className="skill-detail-card" key={skill.slug}>
                  <div className="detail-card-top"><span>SKILL / {String(index + 1).padStart(2, "0")}</span><span className="detail-dot" /></div>
                  <h2>{skill.name}</h2><p className="skill-short">{skill.short}</p>
                  <div className="evidence-block"><h3>Where learned / experience</h3><p>{skill.learned}</p></div>
                  <div className="evidence-block"><h3>How I used it</h3><p>{skill.applied}</p></div>
                  <div className="evidence-block outcome"><h3>Result / evidence</h3><p>{skill.result}</p></div>
                  <div className="chip-row">{skill.tools.map(tool => <span className="chip" key={tool}>{tool}</span>)}</div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="page-cta"><p>Have a project where these skills could help?</p><a className="button button-primary" href="/#contact">Contact me <span aria-hidden="true">↗</span></a></div>
    </div>
  );
}
