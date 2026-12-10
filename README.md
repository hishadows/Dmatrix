# DMatrix Dance Academy web app

Website and studio management app for DMatrix Dance Academy, Patan.

- **Public site** (`/`): photo and video led landing page, classes, trips and events, join form, map. English and Gujarati.
- **Student link** (`/s/<token>`): each student's own page with batch, fee status, UPI pay buttons, QR code and payment history. No login.
- **Admin** (`/admin`): home, students, add student, student detail with fees, fees by month, programs and batches, settings. WhatsApp reminders open WhatsApp with the message ready.

## Status: MVP with dummy data

All data is sample data kept in the browser (localStorage), so changes stay on one device. Login accepts any password. The next step is a real database and login (Supabase planned).

Demo student link: `/s/demo1k7qx2m0`

## Photos and videos

Put files in `public/media/` and set their paths in `src/lib/media.ts`.

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm run lint
```

Built with Next.js 16 (App Router, Cache Components) and Tailwind CSS 4. Deploys on Vercel with no settings needed.
