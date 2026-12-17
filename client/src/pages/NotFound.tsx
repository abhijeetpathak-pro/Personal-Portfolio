import { Link } from "wouter";

export default function NotFoundPage() {
  document.title = "Page not found — Abhijeet Pathak";
  return (
    <div className="inner-page container">
      <div className="page-intro">
        <span className="eyebrow">404 / NOT FOUND</span>
        <h1>This page isn't here.</h1>
        <p>Head back to the portfolio and explore the work, skills, and certificates.</p>
        <Link className="button button-primary" href="/">Back to home <span aria-hidden="true">↗</span></Link>
      </div>
    </div>
  );
}
