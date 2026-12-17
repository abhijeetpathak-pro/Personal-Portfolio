import { Link, useLocation } from "wouter";
import { person } from "@/data/portfolio";

export function SiteLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const links = [
    { href: "/#work", label: "Work", active: location === "/" },
    { href: "/projects", label: "Projects", active: location === "/projects" },
    { href: "/skills", label: "Skills", active: location === "/skills" },
    { href: "/certificates", label: "Certificates", active: location.startsWith("/certificates") },
  ];

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <nav className="nav-inner" aria-label="Main navigation">
          <Link href="/" className="brand-lockup" aria-label={`${person.name}, home`}>
            <span className="brand-mark" aria-hidden="true">AP</span>
            <span className="brand-name">Abhijeet <b>Pathak</b></span>
          </Link>
          <div className="nav-links">
            {links.map(link => (
              <a key={link.label} href={link.href} className={`nav-link ${link.active ? "is-active" : ""}`} aria-current={link.active ? "page" : undefined}>
                {link.label}
              </a>
            ))}
          </div>
          <a className="nav-contact" href="/#contact">Let's talk <span aria-hidden="true">↗</span></a>
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="footer-main">
          <div>
            <div className="footer-name">{person.name}</div>
            <p>{person.role}<br />{person.location}</p>
          </div>
          <div className="footer-links">
            <a href={`mailto:${person.email}`}>Email</a>
            <a href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            <a href={person.website} target="_blank" rel="noreferrer">Website ↗</a>
          </div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} {person.name}</span><a href="#main">Back to top ↑</a></div>
      </footer>
    </div>
  );
}
