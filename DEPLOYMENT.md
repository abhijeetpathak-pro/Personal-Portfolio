# Separate frontend and API deployments

The repository is a pnpm workspace with two independent packages: `client/` is a static React site and `api/` is the Express contact service. The agreed scope is a resume portfolio with a contact form only—no booking, login, admin dashboard, or database.

## Deploy the contact API on Render.

Create a Render **Web Service** connected to `abhijeetpathak-pro/Personal-Portfolio` on branch `main`, with the repository root as its service root directory. Use this configuration:

| Setting | Value |
| --- | --- |
| Build command | `pnpm install --frozen-lockfile --filter portfolio-api...` |
| Start command | `pnpm --filter portfolio-api start` |
| Health check path | `/healthz` |

The service listens on Render's `PORT` and binds to `0.0.0.0`. In Render's service settings, set `NODE_ENV=production`, `CONTACT_TO_EMAIL=pathakabhijeet941@gmail.com`, `ALLOWED_ORIGINS` to the exact public frontend origin(s), comma-separated with no trailing slash, and configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` for an SMTP provider. Keep `SMTP_PASS` secret and never put SMTP credentials in frontend variables. Email delivery is intentionally unavailable in production until SMTP is fully configured; development/Preview replies explicitly say the request was not emailed.

## Deploy the frontend as a static site

Create a separate static-site service from the same repository. Build from the repository root:

- Build command: `pnpm install --frozen-lockfile --filter portfolio-frontend... && pnpm --filter portfolio-frontend build`

- Output directory: `client/dist`

- Build-time variable: `VITE_API_BASE_URL=https://YOUR-API.onrender.com` (replace with your actual API origin)

Configure the host to serve `index.html` for `/skills`, `/certificates`, and `/certificates/:slug`. Included `client/vercel.json` and `client/public/_redirects` files show SPA fallback examples for Vercel and Netlify. Once the frontend domain is final, add that exact origin to the API's `ALLOWED_ORIGINS` and redeploy/restart the API.

## Verify before calling it live

Open `https://YOUR-API.onrender.com/healthz` and confirm `{"ok":true,...}`. Test the contact form after SMTP and CORS are configured; a Preview-only submission is not email delivery. The certificate directory is ready for the certificate images the owner will provide later.

## Official references

- [Render: Deploy a Node Express app](https://render.com/docs/deploy-node-express-app)

- [Render: Web Services](https://render.com/docs/web-services)

- [Vercel: Rewrites for SPA routing](https://vercel.com/docs/rewrites)

- [Netlify: Redirect options and SPA routing](https://docs.netlify.com/routing/redirects/)
