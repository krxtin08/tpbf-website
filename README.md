# The Philippines by Foot — website

The full website for The Philippines by Foot: homepage, events with online booking, About, Partners, News and Contact, plus member accounts and an admin area for the team.

Built with Next.js (React) and a Postgres database, hosted on Vercel.

## What's included

| Area | Pages | What it does |
|---|---|---|
| Public site | `/`, `/events`, `/events/[walk]`, `/about-us`, `/partners`, `/feeds`, `/feeds/[post]`, `/contact` | Same page addresses as the current site. Events and news come from the database. |
| Accounts | `/signup`, `/signin`, `/account` | Email and password sign-up. Members see and cancel their bookings under **My walks**. |
| Booking | on each walk's page | Signed-in members reserve 1–4 slots. Slot limits are enforced, and fully booked walks close automatically. |
| Forms | `/contact`, `/partners#become-a-partner` | Messages are saved to the database and shown in the admin area. |
| Admin | `/admin` | Add, edit, hide or delete walks; see who booked each walk; write news posts; read and tick off messages. |

## Who is an admin

Anyone who signs up or signs in with an email listed in the `ADMIN_EMAILS` setting (comma-separated) gets the admin area. If the setting isn't set, the default in `lib/auth.ts` (kristindelrosario.08@gmail.com) is used. To add a teammate later, add their email in Vercel → Project → Settings → Environment Variables → `ADMIN_EMAILS`, then redeploy.

## Settings (environment variables)

| Name | What it is |
|---|---|
| `DATABASE_URL` | Postgres connection. Added automatically when you connect a Neon database in Vercel's **Storage** tab. |
| `ADMIN_EMAILS` | Emails that get the admin area, e.g. `you@company.com, teammate@company.com`. |

The database tables are created automatically on every deploy (`scripts/migrate.mjs`). The first deploy also adds the walks and news posts from the current site.

## Deploying on Vercel

1. Import this GitHub repository in Vercel (**Add New → Project**).
2. In the project, open **Storage → Create Database → Neon (Postgres)** and connect it to the project.
3. Add `ADMIN_EMAILS` under **Settings → Environment Variables**.
4. Redeploy. Every push to the `main` branch deploys automatically after that.

## Running it on a computer (for developers)

```bash
npm install
cp .env.example .env.local   # then fill in DATABASE_URL and ADMIN_EMAILS
npm run migrate
npm run dev
```

## Notes

- Brand images and logos are loaded from the current site (`thephilippinesbyfoot.com/img/…`) and its image service. If the old site is taken down, move those images into `public/` and update `lib/site.ts`.
- Privacy Policy and Terms of Use link to the current site's pages.
- The site doesn't send emails yet: booking confirmations appear on screen and under **My walks**, and form messages appear in the admin area.
