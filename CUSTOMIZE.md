# Customize this portfolio

This site is a job-hunting portfolio for a developer: a hero with name, role, city and open-to-work status, a project list with filters, one page per project with before/after numbers, a one-page CV download and a 15-minute call booking. Everything below is sample content for a fictional engineer, "Priya Nair".

Most changes need only two places: `shared/brand.config.ts` for fixed text and settings, and the owner dashboard at `/admin` for projects, status, CV and call requests.

## 1. Quick swap table

| What to change | File | Field |
| --- | --- | --- |
| Name, short name, initials | `shared/brand.config.ts` | `name`, `shortName`, `initials` |
| Hero headline | `shared/brand.config.ts` | `hero.lineOne` (`accent` is the colored word), `hero.lineTwo` |
| Role and city under the headline | `shared/brand.config.ts` | `role`, `city` |
| Hero portrait | `client/public/images/` + `shared/brand.config.ts` | `portrait.src`, `portrait.alt` |
| Open-to-work labels | `shared/brand.config.ts` | `statusLabels` |
| Current status and the line under the hero | `/admin` → Status & CV | (database) |
| About text, skills, work history | `shared/brand.config.ts` | `about`, `skills`, `experience` |
| Project types for the filter | `shared/brand.config.ts` | `projectTypes` |
| Projects (text, numbers, images, links, order) | `/admin` → Projects | (database; samples in `server/seed.ts`) |
| CV PDF | `/admin` → Status & CV → Upload a new PDF | (database + storage) |
| Email, phone, WhatsApp, LinkedIn, GitHub | `shared/brand.config.ts` | `contact.*`, `social` |
| Default video-call link | `shared/brand.config.ts` | `contact.meetingLink` |
| Bookable days and times | `shared/brand.config.ts` | `calls.weekdays`, `calls.times`, `calls.daysAhead`, `calls.minNoticeHours` |
| Time zone, date format | `shared/brand.config.ts` | `timeZone`, `locale` |
| Colors | `shared/brand.config.ts` | `theme.*` |
| Fonts | `shared/brand.config.ts` | `fonts.*` |
| Browser tab title, search description | `shared/brand.config.ts` | `seo.title`, `seo.description` |
| Logo and favicon | `client/public/brand/` | `logo.svg`, `mark.svg`, PNG icons |
| Logo in the Manus dashboard | `app.config.ts` | `logoUrl` |

## 2. Replace the logo

The wordmark (`client/public/brand/logo.svg`) is the name drawn as shapes, so it looks the same everywhere. The mark (`client/public/brand/mark.svg`) is the square "P" tile used for the favicon and the dashboard header.

1. Replace `logo.svg` and `mark.svg` with your own SVG files (keep the names, or change `logo.wordmark` and `logo.mark` in the config).
2. To show the name as plain text instead of an image, set `logo.wordmark` to `null`.
3. Replace the PNG icons in the same folder: `mark-192.png` (192×192), `apple-touch-icon.png` (180×180) and `favicon-32.png` (32×32).
4. `app.config.ts` holds `logoUrl`, a public PNG link used by the Manus dashboard. Ask Manus: "Upload my new mark PNG and set it as logoUrl in app.config.ts."

## 3. Change colors and fonts

Colors live in `brand.theme`:

- `bgFrom`, `bgMid`, `bgTo`: the forest-green background gradient
- `glass`: the tint of the frosted panels
- `ink`, `inkMuted`: main and secondary text
- `cyan`, `amber`, `magenta`: the code-highlight colors (links and "after" numbers, main buttons, small accents)

They are turned into CSS variables when the page is built, so every page picks them up. Keep enough contrast between `ink` and the background.

Fonts live in `brand.fonts`. Change `display`, `body` and `mono` to Google Fonts family names and update `googleFontsHref` to a Google Fonts link that loads those families.

## 4. Edit business info

Contact links are built from `brand.contact`: email opens a mail app, WhatsApp opens `wa.me` with a prefilled message, phone uses `tel:`. Use the international number without `+` for `whatsapp`.

Call booking: visitors pick a day and a 15-minute slot. Slots come from `brand.calls` in your own `timeZone`; visitors see them in their own time zone, with your local time underneath. Taken slots disappear automatically.

The sample CV is `client/public/cv/priya-nair-cv.pdf`. The easiest way to replace it is the dashboard (Status & CV → Upload a new PDF). "Use the sample CV again" switches back to the file in `brand.cv.defaultUrl`.

## 5. Edit or clear the sample data

Sample content in the database:

- 1 profile row (status "Open to work", the line under the hero, the CV file)
- 6 projects with cover and process images in `client/public/work/`
- 3 call requests (one waiting for an answer, one with a new time suggested, one confirmed) and their history

It is defined in `server/seed.ts` and inserted once, the first time the server starts with empty tables (see `server/bootstrap.ts`). After that, changes made in `/admin` are never overwritten, and deleted rows do not come back.

- Edit or delete sample projects in `/admin` → Projects. Hidden projects stay saved but leave the site.
- To start clean, ask Manus: "Delete the sample projects and call requests from the database." To bring the samples back later, ask Manus to clear the `seed_version` row in `site_meta` and restart.
- Call requests are only answered in the dashboard; they are not deleted from it.

## 6. Owner dashboard and login

`/admin` uses Manus login. Only the project owner gets in: the user whose Manus account owns this project is given the `admin` role when they sign in. Signing in first does not make anyone an admin; other people who sign in see "Owner only".

The dashboard has three tabs:

- **Calls**: confirm a request (with the video-call link), suggest another time, or decline. Every change shows up on the visitor's private page at `/call/<token>`.
- **Projects**: add, edit, delete, reorder (↑/↓), show or hide, and choose up to three for the hero code editor tabs.
- **Status & CV**: switch between Open to work / Open to freelance / Not looking, edit the line under the hero, upload a new CV.

Each new call request sends you a Manus notification. If you copied this site and cannot open `/admin`, ask Manus: "Make my account the admin of this site."

## 7. Optional integrations

None of these are connected. Ask Manus when you need them:

- **Stripe** (for paid consulting calls): "Add Stripe checkout to the call booking for a paid 30-minute session."
- **Shopify**: not needed for a portfolio; ask Manus if you want to sell products.
- **Email or SMS**: today the visitor's private status page shows every change and you get a Manus notification. Ask Manus: "Send an email to the visitor when I confirm, move or decline a call", and name the email or SMS provider you want to use.
- **Calendar sync**: "Block booked calls in my Google Calendar."
- **Custom domain**: "Connect my domain priyanair.dev to this site." Domains are set in the Manus project settings.

## 8. File map

```
shared/brand.config.ts          all brand and business settings
shared/slots.ts                 call slot and time-zone maths
server/seed.ts                  sample profile, projects and calls
server/bootstrap.ts             runs migrations and inserts the samples once
server/routers.ts               API: public pages, call booking, owner dashboard
server/db.ts                    database queries
drizzle/schema.ts               tables: users, profile, projects, calls, call_events, site_meta
client/src/pages/Home.tsx       hero, projects, about + CV, contact + booking
client/src/pages/ProjectDetail.tsx   /work/:slug
client/src/pages/CallStatus.tsx      /call/:token (visitor's private status page)
client/src/pages/Admin.tsx           /admin
client/src/components/          Hero, Projects, CallBooking, Sections, admin/*
client/src/index.css, site.css  styles
client/public/brand/            logo, mark, icons
client/public/images/           hero portrait
client/public/work/             project images
client/public/cv/               sample CV PDF
app.config.ts                   logo shown in the Manus dashboard
```
