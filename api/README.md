# Portfolio contact API

Standalone Express API for the portfolio contact form. It has no database, login, booking or admin dashboard. It sends valid messages through the Gmail API over HTTPS, so it works on Render Free without outbound SMTP ports.

## Local development

From the repository root, install workspace packages and start the API:

```sh
pnpm install
pnpm --filter portfolio-api dev
```

The API listens on `http://localhost:3001`; `GET /healthz` is the health check and `POST /api/contact` accepts the form. Without Gmail OAuth configured in development, valid submissions return `delivery: "preview"` and are not emailed.

## Gmail OAuth credentials

Use the Gmail account that should send the contact messages. Do not use a Gmail password or App Password; this integration uses OAuth 2.0 with the least-privilege `https://www.googleapis.com/auth/gmail.send` scope.

1. In Google Cloud Console, create/select a project and enable **Gmail API**.
2. Configure the Google Auth Platform consent screen. For an External app in Testing, add the sending Gmail account as a test user. Testing-mode refresh tokens expire after seven days; for ongoing use, publish the app and follow Google's unverified-app/verification guidance that appears for the requested Gmail scope.
3. Create an OAuth client (Web application) and add `https://developers.google.com/oauthplayground` as an authorized redirect URI.
4. Open [Google OAuth 2.0 Playground](https://developers.google.com/oauthplayground), use the settings gear to enable **Use your own OAuth credentials**, and enter that OAuth client ID and secret. In Step 1 request only `https://www.googleapis.com/auth/gmail.send` and authorize with the sending Gmail account. In Step 2 exchange the code and copy the resulting refresh token.
5. In Render, add these environment variables privately: `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`, and `GMAIL_USER` (the same Gmail account authorized above). Keep `CONTACT_TO_EMAIL` as the inbox where contact messages should arrive. Never put these values in Git, frontend code, or chat.

The API exchanges the refresh token for short-lived access tokens, caches each token in memory, then sends via `https://gmail.googleapis.com/gmail/v1/users/me/messages/send`. The sender is the authorized Gmail account and the visitor's address is set as `Reply-To`.

## Render Web Service

Connect the repository to Render with the repository root as the service root directory. Set build command to `pnpm install --frozen-lockfile --filter portfolio-api...`, start command to `pnpm --filter portfolio-api start`, and health check path to `/healthz`. The process binds to `0.0.0.0` on Render's `PORT`.

Set `NODE_ENV=production`, `CONTACT_TO_EMAIL`, `ALLOWED_ORIGINS`, and the four `GMAIL_*` values in Render's environment settings. Production does not accept contact messages for delivery until the Gmail OAuth variables are configured. Once migrated, remove the unused `SMTP_*` variables and revoke the old Gmail App Password in Google Account security settings.

Official references: [Gmail API send guide](https://developers.google.com/workspace/gmail/api/guides/sending), [Gmail send endpoint](https://developers.google.com/workspace/gmail/api/reference/rest/v1/users.messages/send), [Google OAuth web-server flow](https://developers.google.com/identity/protocols/oauth2/web-server), and [Render SMTP restrictions](https://render.com/articles/can-i-send-email-over-smtp-from-render).
