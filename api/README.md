# Portfolio contact API

Standalone Express API for the portfolio contact form. It has no database, login, booking or admin dashboard. It sends messages through Brevo's transactional email API over HTTPS, which works on Render Free without SMTP ports. Brevo's Free plan includes transactional emails and up to 300 sends per day.

## Local development

From the repository root, install workspace packages and start the API:

```sh
pnpm install
pnpm --filter portfolio-api dev
```

The API listens on `http://localhost:3001`; `GET /healthz` is the health check and `POST /api/contact` accepts the form. Without Brevo configured in development, valid submissions return `delivery: "preview"` and are not emailed.

## Brevo setup

1. Create a free account at [Brevo](https://www.brevo.com/).
2. In **Settings → Senders, Domains, IPs → Senders**, add the sender address. For this portfolio, use the Gmail address intended to send the messages and enter the one-time verification code that Brevo sends to that inbox. A free Gmail sender domain cannot be domain-authenticated; Brevo may show a warning, but the sender address can be individually verified. Brevo recommends authenticating a domain for best deliverability if you later own one.
3. In Brevo, create a transactional email API key. Do not use an SMTP key.
4. In the Render service's **Environment** tab, set `BREVO_API_KEY` to that key and make sure `BREVO_FROM_EMAIL` exactly matches the sender address verified in Brevo. Keep `CONTACT_TO_EMAIL` as the inbox where contact messages should arrive. `BREVO_FROM_NAME` can remain `Abhijeet Pathak`.
5. Save changes and let Render deploy/restart. Test the portfolio contact form and check Brevo's transactional email logs plus the recipient inbox.

Keep the API key only in Render's secret environment variables; never put it in Git, frontend code, or chat. Visitor email is set as `Reply-To` so the recipient can reply directly to the person who submitted the form.

## Render Web Service

Connect the repository to Render with the repository root as the service root directory. Set build command to `pnpm install --frozen-lockfile --filter portfolio-api...`, start command to `pnpm --filter portfolio-api start`, and health check path to `/healthz`. The process binds to `0.0.0.0` on Render's `PORT`.

Set `NODE_ENV=production`, `CONTACT_TO_EMAIL`, `ALLOWED_ORIGINS`, `BREVO_API_KEY`, `BREVO_FROM_EMAIL`, and optionally `BREVO_FROM_NAME` in Render's environment settings. Remove unused `GMAIL_*` and `SMTP_*` variables after migration.

Official references: [Brevo free plan and limits](https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans), [Brevo transactional email API](https://developers.brevo.com/docs/send-a-transactional-email), [create/verify a sender](https://help.brevo.com/hc/en-us/articles/208836149-Create-a-new-sender-From-name-and-From-email), and [Render SMTP restrictions](https://render.com/articles/can-i-send-email-over-smtp-from-render).
