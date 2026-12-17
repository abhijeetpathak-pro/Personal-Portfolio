# Architecture — Abhijeet Pathak portfolio

## High-level architecture
- **Frontend:** standalone React + TypeScript + Vite single-page application in `client/`. It renders resume-derived content locally and is built as static files into `client/dist`; it has no dependency on Manus OAuth, tRPC, or server modules.
- **Backend:** standalone Express REST API in `api/`, with an independent package manifest and no frontend imports. It exposes `GET /healthz` and `POST /api/contact`.
- **Contact delivery:** the API validates input, applies rate limits and CORS, and sends a plain-text email through SMTP using server-only environment variables. No database, admin dashboard, or user login is required for the agreed simple portfolio.
- **Preview:** Webdev declares the Vite frontend on port 3000 and API on port 3001. Vite proxies `/api` to the API process so the browser uses the same Preview origin. With SMTP absent, development mode acknowledges a preview submission as not delivered; production fails clearly until SMTP is configured.
- **Production:** deploy the API as a Render Node Web Service (bind `0.0.0.0` and `process.env.PORT`) and deploy `client/dist` separately to any static host. Set `VITE_API_BASE_URL` at frontend build time and restrict API `ALLOWED_ORIGINS` to the deployed frontend origin(s).

## API contract
- `POST /api/contact` accepts `name`, `email`, optional `company`, `subject`, `message`, and an invisible honeypot field.
- Input is trimmed and validated server-side; only plain text is delivered. The visitor's address is set as `replyTo`, so the owner can reply directly.
- SMTP secrets never enter the static bundle. Required production environment: `CONTACT_TO_EMAIL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, and `ALLOWED_ORIGINS`.
- Rate limiting and security headers are active for public traffic; health checks do not send messages.

## Content model
- Resume facts are curated in `client/src/data/portfolio.ts` and typed locally. This deliberate static content model makes the portfolio independently buildable and does not require a server for rendering.
- Resume-backed skills/certificates remain distinguished from the user-confirmed current Java training at DUCAT Institute, Faridabad branch. Bank App and Showpass details are sourced from their linked public repositories; learning/demo scope is stated, and project credentials are never copied into this site.
- All 14 certificate entries have an original supplied PDF and an optimized WebP scan preview in `client/public/certificates/`; gallery cards show the actual scan and detail pages link to the PDF. Unstated dates, IDs, metrics, and project outcomes are left out.

## Visual direction
- Preserve the selected template's dark forest-green palette, glass surfaces, cyan/amber accents, and mono labels.
- Replace the fictional developer/editor hero with a marketing-growth identity and verified impact metric. Do not show the template portrait, invented developer stack, sample client results, or fictional availability status.
- Route map: `/`, `/projects`, `/skills`, `/certificates`, and `/certificates/:slug`. Home shows six selected project cards; `/projects` lists the complete set with repository links and feature summaries.
