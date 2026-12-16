# Yapchop Skills

A shop for 17 AI skill packs at ₹150 each. Buyers pick a pack, pay by UPI, and upload the payment screenshot. You check it on `/admin` and press one button; they get an email with a download link.

## Run it

```powershell
cd D:\SkillShop
npm run dev
```

Open http://localhost:4320. The orders page is http://localhost:4320/admin (the password is `ADMIN_PASSWORD` in `.env.local`). Local runs use the same cloud database and file store as the live site.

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

Commit and push the video; Vercel redeploys and the pack shows it.

## Our own packs

Packs we write ourselves (now: 3D Explainer Shorts) live as plain folders in `private/own/<pack-id>/`: README.txt, LICENSE.txt (the Yapchop Pack Licence), CREDITS.txt, any extra .txt files, and `skills/<skill>/SKILL.md` with references. `npm run packs` zips them into the same shape as the open-source packs, then `npm run packs:upload` sends them to Blob. The folders stay out of git because the repository is public and these are what buyers pay for: keep a backup. Per-pack page extras (tools pill, install hint, reference links) are in `data/extras.json`.

## Pack photos and videos

Each pack has a profile photo and a profile video in `public/media/<pack-id>.jpg` and `.mp4`: short, silent 640px loops. They are stock clips from Mixkit under the Mixkit Stock Video Free License, which allows commercial use; `data/media.json` records where each came from. To swap one, replace both files (keep them small) and push. These are illustrations; real examples of what a pack makes go in `public/samples/` (above).

## Where things are

- **Live site:** Vercel project `yopchop`. Every push to `main` on GitHub deploys it.
- **Orders:** the Neon Postgres database `yopchop-db` (`DATABASE_URL`).
- **Payment screenshots and the ZIPs buyers download:** the private Vercel Blob store `yopchop-files` (`BLOB_READ_WRITE_TOKEN`). Nothing in it has a public address.
- `private/packs/`: the original pack ZIPs. `private/dist/`: the ZIPs buyers get, with LICENSE.txt and CREDITS.txt added. Neither goes to GitHub.
- `data/packs.json`: the catalogue the site shows. Edit skill names and descriptions in `data/overrides.json`, then run `npm run packs`.

After changing the packs, upload them again:

```powershell
npm run packs
npm run packs:upload
```

## Settings on Vercel

Change them in the Vercel dashboard (project yopchop → Settings → Environment Variables), then redeploy. `vercel env pull .env.local` copies them to this computer, so local runs use the same database and store.

Still to add: `UPI_ID` (orders stay closed until it is set), `ADMIN_EMAIL`, and the `SMTP_…` email settings. Until email is set up, nothing is emailed: after you press Send on /admin, copy the link it shows and send it to the buyer yourself.

The skills come from the MIT-licensed Social Media Skills project by Frank Heijdenrijk. Keep the credit in the footer and the LICENSE.txt in every ZIP.
