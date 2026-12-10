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

## Adding videos to the landing page

Clips live in `public/media` as short, muted loops with a poster frame, listed in `src/lib/media.ts`.
Encode each one small (about 0.5 to 1 MB) so the page stays fast on mobile data:

```bash
ffmpeg -ss 10 -t 9 -i input.mp4 -an -vf "scale=480:-2,fps=30" -c:v libx264 -preset slow -crf 30 \
  -pix_fmt yuv420p -movflags +faststart public/media/name.mp4
ffmpeg -ss 0.3 -i public/media/name.mp4 -frames:v 1 -q:v 4 public/media/name.jpg
```

Use `scale=1280:-2` and `-crf 28` for the wide hero clip. Clips only download when scrolled near.
