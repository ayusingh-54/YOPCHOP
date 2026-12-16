# Yapchop Skills

A shop for 17 AI skill packs at ₹150 each. Buyers pick a pack, pay by UPI, and upload the payment screenshot. You check it on `/admin` and press one button; they get an email with a download link.

## Run it

```powershell
cd D:\SkillShop
npm run dev
```

Open http://localhost:4320. The orders page is http://localhost:4320/admin (the password is `ADMIN_PASSWORD` in `.env.local`).

## Settings (`.env.local`)

`.env.example` lists every setting. Restart `npm run dev` after changing one.

| Setting | What it does |
| --- | --- |
| `UPI_ID`, `UPI_NAME` | The UPI ID buyers pay, shown as a QR code at checkout. Until it's set, checkout runs in test mode, and the live site refuses orders. |
| `ADMIN_PASSWORD`, `SESSION_SECRET` | Sign-in for `/admin`. |
| `ADMIN_EMAIL` | Gets an email for every new order. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Sends the emails. For Gmail: `smtp.gmail.com`, port `465`, your address, and an App Password (Google Account → Security → App passwords). Until these are set, emails are saved to `private/outbox`. |
| `SITE_URL` | Your real address once the site is online. Used in emails and links. |

## Add a sample video

Put the video in `public/samples/<pack-id>.mp4`, for example `public/samples/linkedin.mp4`. You can also add `<pack-id>.jpg` as its first frame. The pack switches from the drawn sample to the video. Upright 9:16 MP4 (H.264) under about 8 MB works best.

Pack IDs: starter, writing-essentials, content-calendar-and-planning, video-creation, instagram-and-reels, tiktok, youtube, linkedin, x-twitter, threads, facebook, pinterest, visual-design, ai-voice-and-music, growth-and-engagement, analytics-and-optimization, agency-starter.

On the live site (`npm run build` + `npm start`), run the build again after adding videos.

## Where things are

- `private/packs/`: the original pack ZIPs.
- `private/dist/`: the ZIPs buyers get. Each has LICENSE.txt and CREDITS.txt added. Rebuild them with `npm run packs`.
- `data/packs.json`: the catalogue the site shows. It's made by `npm run packs`. Edit skill names and descriptions in `data/overrides.json`.
- `private/shop.db`: orders. `private/uploads/`: payment screenshots.
- Nothing in `private/` is served to the web. Back it up.

## Before going live

- The site needs a server with a disk that keeps files between restarts (a small VPS, Railway or Render with a volume). Serverless hosting such as Vercel loses the order database and screenshots.
- Set every setting above, including `SITE_URL` with https.
- The skills come from the MIT-licensed Social Media Skills project by Frank Heijdenrijk. Keep the credit in the footer and the LICENSE.txt in every ZIP.
