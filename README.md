# CUT // 26 — The 2026 Director's Cut

![CUT // 26 — Your year wasn't a playlist. Make it a poster.](./public/og-image.png)

> *"Your year wasn't a playlist. Make it a poster."*

**CUT // 26** is a mobile-first interactive editorial poster studio for December 2026. Answer 5 rapid-fire prompts in under 45 seconds, and the backend editorial engine transforms your raw answers into razor-sharp, deadpan poster copy rendered across **4 switchable, solid-ink typographic templates** with **live HTML5 Canvas photo shaders**, **draggable stamps**, **procedural Web Audio sound design**, and **high-DPI PNG export** built for Instagram Stories, WhatsApp Status, and social posts.

---

## Features

### 1. Zero-Login 5-Prompt Brief (`MicroForm`)
Fast, keyboard-friendly (`Enter` to advance) flow with quick-fill chips and strict character limits:
1. **Genre Selection** — Choose the tone for your year: `Psychological Thriller`, `Indie Comedy`, `Survival Documentary`, `Slow-Burn Drama`, or `Chaotic Sci-Fi`.
2. **Unplanned Plot Twist** (max 90 chars) — The inciting incident of your 2026.
3. **Unexpected Side Quest** (max 70 chars) — The subplot you didn't schedule.
4. **Signature Excuse** (max 70 chars) — Your recurring piece of dialogue.
5. **Lead Credit, Energy & Optional Still** — Your billing name (max 26 chars), one-word 2026 energy (max 20 chars, with presets), and an optional portrait processed 100% locally in your browser.

### 2. Four Solid-Ink Typographic Systems
Switch instantly between four museum-grade layouts and four bold, high-contrast palettes:

| Template | Style | Default Colorway |
|---|---|---|
| **01. Swiss Bold** | Grid-locked typographic poster with crisp ink borders and geometric art | International Orange (`#FF3B00`) |
| **02. A24 Screenprint** | Indie cinema key art with critic quote, title lockup, and billing block | Acid Volt (`#CCFF00`) |
| **03. Vinyl Sleeve** | Album cover layout featuring plot twist & side quest tracklist | Electric Cobalt (`#0047FF`) |
| **04. Thermal Receipt** | Itemized year-in-review receipt with witty metrics and verdict | Cadmium & Pink (`#FFD600` / `#FF1E8A`) |

**Switchable Colorways** (available on every template):
- **International Orange** (`#FF3B00`)
- **Acid Volt** (`#CCFF00`)
- **Electric Cobalt** (`#0047FF`)
- **Cadmium & Pink** (`#FFD600` / `#FF1E8A`)

### 3. Live HTML5 Canvas Photo Shaders & Vector Art
Every visual runs locally in the browser with zero AI-generated images or stock photos:
- **Solid Duotone** — High-contrast 2-tone screenprint ink using an ordered 2×2 Bayer threshold.
- **Halftone Dots** — Luminance-scaled circular print dot grid.
- **High-Contrast Noir** — Stark 1-bit black & white threshold rendering.
- **Bold Geometric Vector** — Genre-specific SVG geometric artwork (`GenreVectorArt`).
- Includes a one-tap **Use Studio Silhouette** generator for testing shaders without uploading a file.

### 4. Draggable Editorial Stamps
Layer up to **2 active stamps** at a time directly onto the poster stage with physics-based drag interaction:
- `DIRECTOR'S CUT` (`2026 ARCHIVE`)
- `BASED ON A TRUE STORY` (`UNVERIFIED`)
- `PASSED BY CENSORS` (`CERT. 26`)
- `100% REAL CHAOS` (`NO AI SLOP`)

### 5. Procedural Web Audio Sound Engine
Synthesized entirely via the native **Web Audio API** (`src/utils/soundEngine.ts`) — zero external MP3s or audio downloads:
- **Mechanical Shutter Click** — Bandpass noise transient + low-end triangle body thud on submit, re-roll, upload, and export.
- **Thermal Paper Tear** — Swept bandpass noise burst when switching to the `04. Thermal Receipt` template.
- **Reel Tick** — Subtle sine pitch drop on UI toggles and step navigation.
- **Stamp Thud** — Punchy low-frequency thud when placing editorial stamps.
- **Toggleable Ambient Score** — Warm low-pass filtered D2 + A2 analog synth drone modulated by a slow LFO (`SCORE: ON/OFF`).

### 6. High-DPI Export, Sharing & Copy Re-rolls
- **Dual Aspect Ratios**:
  - `9:16 STORY` — Stage `360×640`, exported at 3× → **`1080×1920` PNG**
  - `4:5 POST` — Stage `360×450`, exported at 3× → **`1080×1350` PNG**
- **Two-pass `html-to-image` rendering** after `document.fonts.ready` ensures Google Fonts and canvas shaders serialize cleanly across desktop and mobile browsers.
- **Native Web Share API** fallback to direct PNG download when `navigator.canShare({ files })` is unavailable.
- **Re-roll Copy** — Sends an incremented `rerollSeed` to regenerate a completely new editorial angle, title metaphor, critic source, and receipt metrics without leaving the studio.
- **URL Shortcuts**:
  - `/?autostart=1` — Jumps directly into the 5-prompt form.
  - `/?demo=studio` — Opens the studio immediately with the preloaded sample cut (`THE 2AM DEPLOYMENT`).

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`)
- **Motion & Icons**: `motion` (Framer Motion), `lucide-react`
- **Export**: `html-to-image` (`toPng`)
- **Audio**: Native Web Audio API
- **Fonts**: Google Fonts — `Space Grotesk`, `Playfair Display`, `JetBrains Mono`
- **Backend**: Express 4 running on Node.js (`server.ts`)
- **AI Editorial Engine**: Official `@google/genai` SDK using `ai.interactions.create` with strict JSON schema output (`store: false`, `gemini-3.5-flash-lite` primary with `gemini-4-hydrogen` fallback)

---

## Project Structure

```text
.
├── api/
│   ├── generate-cut.ts               # Vercel Serverless Function (POST /api/generate-cut)
│   └── health.ts                     # Vercel Serverless Function (GET /api/health)
├── public/
│   └── og-image.png                  # 1200×630 OpenGraph & Twitter share card
├── index.html                        # HTML entry point, OG/Twitter/JSON-LD metadata, fonts
├── metadata.json                     # App metadata and server-side Gemini capability
├── package.json                      # Scripts & dependencies
├── vercel.json                       # Vercel build, function timeout & SPA rewrites
├── server.ts                         # Express server (Vite middleware in dev, dist/ in prod)
├── server/
│   └── geminiService.ts              # Server-only @google/genai copywriter & JSON schema
├── src/
│   ├── main.tsx                      # React root mount
│   ├── App.tsx                       # App state machine (landing → form → loading → studio)
│   ├── index.css                     # Tailwind CSS v4 entry & global styles
│   ├── types/
│   │   └── cut.ts                    # Shared types, genres, palettes, stamps, limits
│   ├── services/
│   │   └── geminiService.ts          # Client fetch wrapper for POST /api/generate-cut
│   ├── utils/
│   │   ├── posterLogic.ts            # Validation, sanitization, export sizing, helpers
│   │   ├── posterLogic.test.ts       # Unit tests (node:test)
│   │   └── soundEngine.ts            # Procedural Web Audio API synthesizer
│   └── components/
│       ├── TopBar.tsx                # Minimal studio header & FX toggle
│       ├── LandingHero.tsx           # Editorial hero & 4 interactive template previews
│       ├── MicroForm.tsx             # 5-step prompt flow with photo upload validation
│       ├── EditorialLoader.tsx       # Typesetting transition screen
│       ├── PosterStudio.tsx          # Main studio shell, controls dock, PNG export/share
│       ├── HalftoneImage.tsx         # HTML5 Canvas duotone / halftone / noir processor
│       ├── GenreVectorArt.tsx        # Solid-ink geometric SVG artwork per genre
│       └── posters/
│           ├── PosterStage.tsx       # Aspect-ratio container & draggable stamp layer
│           ├── SwissPoster.tsx       # 01. Swiss Bold template
│           ├── A24Poster.tsx         # 02. A24 Screenprint template
│           ├── VinylPoster.tsx       # 03. Vinyl Sleeve template
│           └── ReceiptPoster.tsx     # 04. Thermal Receipt template
├── .env.example                      # Required environment variable template
└── walkthrough.md                    # Security audit summary & PoC verification traces
```

---

## Getting Started

### Prerequisites
- **Node.js** v22+ (required to run `node server.ts` natively in production)
- **A Gemini API key** configured via environment variable `GEMINI_API_KEY`

### Installation & Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```

   | Variable | Required | Description |
   |---|---|---|
   | `GEMINI_API_KEY` | Yes (for generation/re-rolls) | Server-side API key read exclusively in `server/geminiService.ts`. Never exposed to the client bundle. |
   | `APP_URL` | Optional | Hosted service URL (injected automatically in deployment environments). |
   | `PORT` | Optional | Server port; defaults to `3000`. |

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Runs Express with Vite middleware mounted on `http://localhost:3000`.

> **Tip:** Without a `GEMINI_API_KEY` configured, you can still explore all 4 templates, colorways, shaders, draggable stamps, sound effects, and PNG export via `http://localhost:3000/?demo=studio`.

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Express + Vite dev server (`tsx server.ts`) on port `3000`. |
| `npm run build` | Builds the production frontend bundle into `dist/` (`vite build`). |
| `npm run start` | Runs the production server (`node server.ts`), serving `dist/` and `/api/*`. |
| `npm run lint` | Runs strict TypeScript type-checking (`tsc --noEmit`). |
| `npm run clean` | Removes `dist/` and `server.js`. |
| `npx tsx --test src/utils/posterLogic.test.ts` | Executes the unit test suite via Node's built-in test runner. |

---

## API Reference

All backend routes are served from `server.ts` with a `16kb` JSON payload limit, disabled `X-Powered-By` header, and `X-Content-Type-Options: nosniff` / `Referrer-Policy: strict-origin-when-cross-origin` headers.

### `GET /api/health`
Health check endpoint.
- **200 OK**: `{ "ok": true }`

### `POST /api/generate-cut`
Validates user inputs, requests structured poster copy from Gemini, sanitizes every field against strict typographic limits, and returns poster copy JSON.

**Request Body**
```json
{
  "genre": "Psychological Thriller",
  "plotTwist": "Joined a hackathon for fun, ended up pitching a startup",
  "sideQuest": "Learning embedded C++ at 2 AM",
  "signatureExcuse": "My network is acting up right now",
  "leadName": "ABDULLAH",
  "energyWord": "RELENTLESS",
  "rerollSeed": 0
}
```

**Success Response (`200 OK`)**
```json
{
  "copy": {
    "movieTitle": "THE 2AM DEPLOYMENT",
    "tagline": "He came for the free pizza. He left with a term sheet.",
    "criticQuote": "\"Tightly wound, caffeine-soaked, and alarmingly relatable.\"",
    "criticSource": "THE FACE ARCHIVE",
    "plotTwistHeadline": "ACCIDENTAL STARTUP PITCH",
    "sideQuestHeadline": "BARE-METAL C++ AT 2 AM",
    "excuseVerdict": "SUSPECT PACKET LOSS DETECTED",
    "receiptItems": [
      { "item": "UNPLANNED PITCH", "cost": "01 LIVE" },
      { "item": "2AM COMPILER", "cost": "1,420 HRS" },
      { "item": "NETWORK ALIBIS", "cost": "99.4%" }
    ],
    "creditsBlock": "A CUT // 26 PRODUCTION · STARRING ABDULLAH · PSYCHOLOGICAL THRILLER · ENERGY RELENTLESS · DEC 2026"
  }
}
```

**Error Responses**
- `400 Bad Request` — Invalid JSON body, non-object payload, or missing/invalid prompt fields (includes `fieldErrors`).
- `413 Payload Too Large` — Request body exceeds `16kb`.
- `502 Bad Gateway` — Upstream editorial generation failure.
- `503 Service Unavailable` — `GEMINI_API_KEY` is not configured.
- `404 Not Found` — Any unknown `/api/*` endpoint returns `{ "error": "API endpoint not found." }`.

---

## Editorial Rules & Security Safeguards

- **Strict Typographic Enforcement (`sanitizePosterCopy`)** — Strips emojis, hashtags, exclamation marks, and ASCII control characters; wraps critic quotes cleanly; truncates every field at word boundaries (`movieTitle` ≤ 30, `tagline` ≤ 65, `criticQuote` ≤ 82, `criticSource` ≤ 25, headlines ≤ 32, `excuseVerdict` ≤ 42, receipt items = 3 with `item` ≤ 18 & `cost` ≤ 10, `creditsBlock` ≤ 105).
- **Server-Side Key Isolation** — `GEMINI_API_KEY` is never passed to or bundled in the client.
- **Runtime Input Hardening** — `validateCutInput` rejects non-string/object payloads safely with clean HTTP `400` responses instead of throwing parser or type errors.
- **Local Raster-Only Image Handling** — Uploaded photos are never sent to the server; `validateImageFile` enforces raster MIME types (`PNG`, `JPEG`, `WebP`, `GIF`, `AVIF`; SVG rejected) under 15 MB, and `HalftoneImage` accepts only validated `data:image/*` (non-SVG) and `blob:` sources.
- **Safe Rendering** — All text is rendered via React JSX bindings with zero raw HTML injection.

See [`walkthrough.md`](./walkthrough.md) for the full pre-deployment audit summary and verification traces.

---

## Deployment

### Vercel
The repository includes Vercel Serverless Functions (`api/health.ts` and `api/generate-cut.ts`) and `vercel.json` so `/api/*` routes run automatically alongside the Vite SPA bundle:

1. Push the repository to GitHub/GitLab/Bitbucket and import it into Vercel.
2. In **Project Settings → Environment Variables**, add `GEMINI_API_KEY` with your Gemini API key (get one at [aistudio.google.com/apikey](https://aistudio.google.com/apikey)) for Production, Preview, and Development as needed.
3. Deploy (or redeploy after adding the environment variable). `vercel.json` handles building `dist/`, routing `/api/*` to serverless functions, and setting a 30s timeout on `api/generate-cut.ts`.

> **Social Share Preview (`og-image.png`):** `index.html` includes OpenGraph, Twitter Card, and Schema.org `WebApplication` metadata pointing to `/og-image.png` (`1200×630`). At build time (`vite.config.ts`) and runtime (`server.ts`), relative OG paths are automatically rewritten to absolute `https://` URLs using `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` on Vercel or request headers on Node.js deployments. Optionally set `SITE_URL` if you want to pin a custom domain.

### Node.js / Docker / Cloud Run
Build the frontend and start the production Express server:

```bash
npm run build
NODE_ENV=production npm start
```

When `NODE_ENV=production` is set, `server.ts` serves static assets from `dist/`, routes unknown paths to `dist/index.html` for SPA navigation, keeps unknown `/api/*` paths returning JSON `404`, and listens on `0.0.0.0:${PORT || 3000}`. Make sure `GEMINI_API_KEY` is set in your runtime environment secrets.
