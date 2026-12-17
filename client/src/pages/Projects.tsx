import { Link } from "wouter";
import { projects } from "@/data/portfolio";

export default function ProjectsPage() {
  document.title = "Projects — Abhijeet Pathak";
  return (
    <div className="inner-page container">
      <div className="page-intro">
        <span className="eyebrow">PROJECTS & BUILDS</span>
        <h1>Selected work, <em>with the details.</em></h1>
        <p>{projects.length} projects across digital growth, web development, and Java practice. The Bank App and Showpass summaries reflect features visible in their public repositories.</p>
        <Link className="back-link" href="/">← Back to portfolio</Link>
      </div>
      <div className="project-directory">
        {projects.map((project, index) => (
          <article className="project-card project-directory-card" key={project.title}>
            <div className="project-index">{String(index + 1).padStart(2, "0")}<span>{project.category}</span></div>
            <h2>{project.title}</h2>
            <p>{project.summary}</p>
            {"highlights" in project ? (
              <ul className="project-highlights">
                {project.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}
              </ul>
            ) : null}
            <div className="chip-row">{project.technologies.map(technology => <span className="chip" key={technology}>{technology}</span>)}</div>
            {"scopeNote" in project ? <p className="project-scope-note">{project.scopeNote}</p> : null}
            <div className="project-source-links">
              <a className="text-link" href={project.url} target="_blank" rel="noreferrer">{project.urlLabel} <span aria-hidden="true">↗</span></a>
            </div>
          </article>
        ))}
      </div>
      <div className="page-cta"><p>Interested in a project or collaboration?</p><a className="button button-primary" href="/#contact">Contact me <span aria-hidden="true">↗</span></a></div>
    </div>
  );
}
