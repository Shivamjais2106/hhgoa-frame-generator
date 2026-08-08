# HH Goa 2026 — Frame / Builder ID Generator

Built for the HH Goa 2026 shortlisting task ("HH Goa Frame / ID Card Generator").
Upload a photo → get a branded HH Goa 2026 graphic in seconds → download or share to X with `#FrameInGoa`.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000

Production build:

```bash
npm run build
npm run start
```

## Deploying (for the "live working link" submission)

This is a static/client-only Next.js app — the fastest path is Vercel:

1. Push this folder to a GitHub repo.
2. Import it at vercel.com → New Project → deploy with defaults (no env vars needed).
3. Submit the resulting `*.vercel.app` URL.

## How it works

- **No backend, no upload.** Everything — HEIC conversion, cropping, frame
  compositing — happens in the browser via the Canvas API. Nothing about the
  user's photo ever leaves their device.
- `lib/drawFrame.ts` — the actual frame renderer. Draws the photo (cover-fit,
  with user pan/zoom), a bottom gradient, the dashed "ticket" border, two
  procedural palm silhouettes, the rotated pink "गोवा" sticker badge, and the
  yellow HACKER HOUSE wordmark + mono ticket labels + hashtag chip. Takes a
  `mode: "frame" | "id"` flag so Format B (name + stack on the card) reuses
  the exact same renderer.
- `lib/image.ts` — file validation + HEIC/HEIF → JPEG conversion
  (`heic2any`), so iPhone photos work without extra steps.
- `hooks/useResolvedFonts.ts` — Canvas's `ctx.font` can't read CSS custom
  properties, so this reads the *actual* generated font-family names that
  `next/font` writes onto `<html>` and waits for `document.fonts.ready`
  before the first draw (avoids a fallback-font flash).
- `components/FrameEditor.tsx` — live canvas preview; drag-to-reposition via
  Pointer Events, a single zoom slider, and the Format A/B toggle.
- `components/ResultActions.tsx` — Download (`canvas.toBlob` → real PNG
  file) and Share to X. Tries the native Web Share API first (attaches the
  actual image file on supporting mobile browsers); otherwise downloads the
  PNG and opens the X composer with the caption + `#FrameInGoa` pre-filled,
  since X's web intent URL cannot accept a file attachment directly.

## Brand tokens

Colors, type pairing, and the frame's visual language (dashed ticket border,
pink Devanagari sticker badge, yellow serif wordmark, mono "ticket" labels,
palm motifs) were pulled directly from the official hhgoa.com site and brand
screenshots — see `tailwind.config.ts` for the token list.
