# Portfolio contact API

Standalone Express API for the portfolio's contact form. It has no database, login, booking, admin dashboard or dependency on the frontend package. It emails valid submissions to the configured portfolio inbox through SMTP.

## Local development

From the repository root, install workspace packages and start the API:

```sh
pnpm install
pnpm --filter portfolio-api dev
```

The API listens on `http://localhost:3001`; `GET /healthz` is the health check and `POST /api/contact` accepts the form. Without SMTP configured in development, valid submissions return `delivery: "preview"` and are explicitly not emailed.

## Render Web Service

Connect the repository to Render with the repository root as the service root directory. Set build command to `pnpm install --frozen-lockfile --filter portfolio-api...`, start command to `pnpm --filter portfolio-api start`, and health check path to `/healthz`. The process binds to `0.0.0.0` on Render's `PORT`.

Configure `NODE_ENV=production`, `CONTACT_TO_EMAIL`, `ALLOWED_ORIGINS`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` in Render's environment settings. Production does not accept contact messages for delivery until SMTP is configured. Keep `SMTP_PASS` out of Git and out of the frontend's `VITE_*` variables.

Official Render references: [Node/Express quickstart](https://render.com/docs/deploy-node-express-app) and [Web Services](https://render.com/docs/web-services).
