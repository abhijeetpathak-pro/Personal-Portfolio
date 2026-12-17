# Abhijeet Pathak — digital marketing portfolio

## Product

An English-language, resume-backed portfolio for Abhijeet Pathak. Recruiters and potential clients can review his experience, selected web and marketing projects, skill evidence, listed certificates, download the supplied resume, and contact him through a form.

## Architecture

The static React/TypeScript/Vite frontend is independently buildable from `client/`; the Express API is a separate package under `api/` and is intended for a Render Web Service. The API handles only contact submissions, sends email through configured SMTP, and has no login, admin UI, booking workflow, or database. In Manus Preview, Vite proxies contact API requests to a separate local API process. Production deployment settings are recorded in `DEPLOYMENT.md`.

## Content and appearance

Resume details live in `client/src/data/portfolio.ts`, including professional experience, selected projects, 12 skill profiles and all 11 professional certificates. The homepage features six key skills and a certificate preview; dedicated pages show all skills and certificates, with one details route per certificate. Text remains careful about evidence: the resume-reported 40% site-performance increase is shown as stated, while unquantified outcomes are not converted into invented numbers. Certificate images, dates and credential IDs are not shown as verified until supplied.

Reuse the source template's dark forest-green palette and glass surfaces, but replace the fictional software-developer identity and sample content with a polished growth-marketing portfolio. Keep the public-facing site responsive, accessible, and focused on proof-backed work.
