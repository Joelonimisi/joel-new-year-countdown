# Joel's New Year Countdown 🎆

**Live:** https://joel-new-year-countdown.vercel.app

Joel wishes everyone a happy countdown. A small static site (plain
HTML/CSS/JS, no build step, no dependencies) that counts down to
**1 January 2027, 00:00 Africa/Lagos (WAT)** for every visitor, wherever
they are — so everyone hits midnight together.

## What's on it

- **Photo hero** — 28 celebration photos crossfading full-screen with a slow
  zoom. The order shuffles each visit (first photo stays), and only the
  current + next photo are loaded, so it stays light on mobile data.
- **Rotating wishes** — the headline cycles every 3 seconds: *Welcome to
  the new year → the new month → your best year yet → new beginnings →
  answered prayers → good health → peace of mind → favour everywhere you
  go → a year of open doors → joy that stays.*
- **Countdown** — hours/minutes/seconds to midnight Lagos time, labelled
  "Lagos time (WAT)". At midnight it flips itself to **Happy New Year
  2027** with a warm wish from Joel, no refresh needed.
- **Fireworks** — canvas fireworks, gentle during the day, a **heavy show
  from 22:00 WAT on 31 Dec to 01:00 WAT on 1 Jan**, biggest in the first
  minute of 2027. The schedule runs on Lagos time, not the visitor's clock.
  Tap anywhere to launch one. Particle counts are capped on small screens,
  animation pauses when the tab is hidden, and everything stills under
  `prefers-reduced-motion`.
- **Sharing** — WhatsApp share and copy-link buttons, Open Graph/Twitter
  cards for link previews.

## Swap in Joel's own photos (3 steps)

The launch photos are Pexels stock placeholders (see `PHOTO-CREDITS.md`),
ready to be replaced with Joel's own friends-and-family photos:

1. Drop the new photos into `photos/` (JPEG, ~1280px wide is plenty), **or**
   upload them to Cloudinary and copy each image URL.
2. Edit `photos.json`: one entry per photo —
   `{ "src": "photos/my-photo.jpg", "alt": "…", "credit": "Joel" }`.
   For Cloudinary, `src` is just the full `https://res.cloudinary.com/…` URL.
   The first entry is the opening photo every visitor sees first.
3. Redeploy (push the folder to Vercel again). No code changes needed.

Note: the photos themselves live in `photos/` as listed in `photos.json`.
If you cloned this repo and `photos/` is empty, the images still need to be
added there (or point `photos.json` at Cloudinary URLs) before the slideshow
will show.

## Run locally

Any static server works, e.g.:

```sh
npx serve .
# or
python3 -m http.server 8000
```

Then open the printed local URL. (Opening `index.html` as a `file://` page
also works, except the `photos.json` fetch may be blocked by the browser —
the built-in first photo still shows.)

## Files

- `index.html` — page, meta/OG tags, share buttons
- `styles.css` — all styling
- `app.js` — countdown, rotating wishes, slideshow, fireworks
- `photos.json` — photo manifest (swap photos here)
- `photos/` — the celebration photos
- `PHOTO-CREDITS.md` — Pexels credits for the launch stock photos

With love, Joel.
