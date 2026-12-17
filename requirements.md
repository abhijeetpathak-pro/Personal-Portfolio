# Product requirements — Abhijeet Pathak portfolio

## User and content
- Rebrand the selected Developer Portfolio template for Abhijeet Pathak, Digital Marketing Professional and Growth Strategist, using the supplied resume as the factual source.
- Keep public-facing copy in English to match the resume. The site should emphasize Faridabad, Haryana, 3.3+ years of experience, digital marketing, WordPress/web delivery, and measurable growth work.
- Replace fictional template content, identities, sample projects, contact links, and resume with resume-supported facts only. Do not invent metrics, certificate dates, credential IDs, clients' results, or skill-training sources.
- Resume-sourced quantified result: a 40% increase in site performance at Witqualis Technologies, attributed in the resume to optimization standards and coordination with developers. Other outcomes may be described qualitatively only when the resume states them.
- Use resume-sourced email, phone, LinkedIn, website and project URLs. Do not invent GitHub or other profiles.

## Skills and certificates
- Homepage shows a preview of six key skills and a clear “View all skills” link to a separate Skills page.
- Skills page includes all substantiated skills, with context from roles/projects/certifications, work performed, and results where the resume provides them. Use a plain statement when a result is not quantified rather than fabricating a number.
- Include Java as a user-confirmed skill currently being learned; label it as in progress, keep it distinct from professional experience, and do not claim Java project outcomes or proficiency not supplied by the user.
- Identify the current Java training as DUCAT Institute, Faridabad branch, based on the user's clarification.
- Include the Bank App and Showpass Movie Ticket Booking System as repository-verified learning projects; retain a six-project homepage preview and provide a separate “View all projects” page with source links and accurate, non-production scope notes.
- Homepage shows a certificate preview and a “View all certificates” link to a separate Certificates page. The page includes 11 resume-listed credentials, two additional AI certificates and one Coding Ninjas certificate of participation (14 entries total).
- Every certificate card displays its supplied scan image without cropping; every detail route shows the same scan and links to the original PDF. All listed titles, issuers and visible dates follow the supplied scans; the Email Marketing issuer is Juno as shown on its scan, despite the resume's Great Learning label.
- Keep the certificate catalogue readable without requiring visitors to open or download a scan, while making the original evidence available on demand.

## Contact and deployment
- Remove call booking, private call-status pages, Manus login, and owner/admin dashboard from the public product.
- Keep the contact form and make it submit through a standalone Express API, housed separately from the static React frontend and suitable for deployment as an independent Render Web Service (no VPS required).
- Contact submissions should be delivered to the email address in the resume via SMTP configured as Render environment secrets. Do not imply live email delivery before SMTP credentials and deployment are configured.
- Protect the API with schema validation, payload limits, a honeypot, rate limiting, and production CORS allowlisting. Keep secrets out of the client build.
- In the Manus Preview, run the frontend and API as separate processes; use an explicit preview-only response when email credentials are absent, and clearly state that such preview submissions are not delivered.
- Provide concise deployment instructions for the API (Render) and frontend (static host) including the environment variables and separate build/start settings.

## Design and delivery
- Retain the selected template's forest-green, glass-panel visual language, but remove its developer-specific visuals and all fictional imagery/content. Use a polished, responsive marketing/growth portfolio design.
- Keep accessible keyboard navigation, form labels and status messages, reduced-motion support, and sensible mobile layouts.
- Verify all routes, client build, API tests, contact submission behavior in preview mode, and HTTP readiness before delivery.
- Save the work as a Manus-managed project checkpoint; do not switch to a personal GitHub repository without the user's repository choice and confirmation.
- Do not copy credentials or secrets from the linked public project repositories into the portfolio; rotate exposed credentials before treating the Showpass backend as production-ready.
- Withhold a direct source link to a repository containing committed credentials until those credentials are rotated and the exposed history is cleaned.
