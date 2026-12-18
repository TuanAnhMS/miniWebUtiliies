# miniWebUtiliies — Project Plan & Architecture

> **Goal:** Build a fast, beautiful, 100% frontend (zero-backend, local-first) hub of free web utility tools with short full-path URLs (no `#` fragments), global multilingual SEO so users in any language can discover every tool via search engines, and a clean **Buy Me a Coffee** support widget on every page.

---

## 1. Core Principles & Requirements

1. **100% Frontend / Zero Backend**
   - Every tool processes data locally in the user's browser (Web APIs, Canvas, Web Audio API, WebAssembly).
   - Zero server hosting costs (deploys as pure static files to GitHub Pages or Cloudflare Pages).
   - Privacy-first selling point: *"Your files and data never leave your device."*
2. **Full-Path Short URLs — Zero `#` Fragments**
   - Every route is a real, short, clean URL with a trailing slash (e.g., `/mic/`, `/json/`, `/vi/mic/`, `/ja/json/`).
   - Powered by History API client-side routing (`src/router.ts`, matching `ExcelTAD`'s proven pattern) combined with a post-build static prerenderer (`scripts/prerender.mjs`) that emits a real `<route>/index.html` for every page and language.
3. **Beautiful Welcome Page (ExcelTAD-Inspired)**
   - Crisp dark/light theme switcher, instant search bar + category filter pills, "Recently Used" quick bar (`localStorage`), clean tool cards with custom inline SVG icons, privacy trust strip, and a tasteful supporter card.
4. **Buy Me a Coffee on Every Page**
   - Central config (`src/config.ts`) holding `BUY_ME_A_COFFEE_URL`, `KOFI_URL`, and `GITHUB_SPONSORS_URL`.
   - Appears consistently on **every** page:
     - Compact ☕ button in the top header.
     - Non-intrusive gratitude banner below each tool's workspace (*"100% free, no ads, runs locally in your browser. If this saved you time, buy me a coffee ☕"*).
     - Footer support card.
5. **Multilingual Global SEO ("Searchable in Every Language" Strategy)**
   - **12 launch languages** covering >80% of global search traffic:
     - `en` (English — default at root `/`)
     - `vi` (Tiếng Việt — `/vi/`)
     - `es` (Español — `/es/`)
     - `zh` (中文 — `/zh/`)
     - `ja` (日本語 — `/ja/`)
     - `ko` (한국어 — `/ko/`)
     - `fr` (Français — `/fr/`)
     - `de` (Deutsch — `/de/`)
     - `pt` (Português — `/pt/`)
     - `hi` (हिन्दी — `/hi/`)
     - `id` (Bahasa Indonesia — `/id/`)
     - `ar` (العربية — `/ar/`, with `dir="rtl"`)
   - **How static prerendering makes every language rank on Google/Bing/Yandex/Baidu:**
     1. **Dedicated static HTML per `(language, tool)`**: `dist/mic/index.html`, `dist/vi/mic/index.html`, `dist/ja/mic/index.html`, etc., each with native `<html lang="...">`, localized `<title>`, `<meta name="description">`, `<meta name="keywords">`, `<h1>`, tool guide, examples, and localized FAQ rendered directly in static HTML (no JS needed for bots to index).
     2. **Full `hreflang` Cross-Linking**: Every page emits `<link rel="alternate" hreflang="xx" href="...">` for all 12 languages plus `hreflang="x-default"` and `<link rel="canonical">`.
     3. **Multilingual `sitemap.xml`**: Lists every tool × language URL with `xhtml:link` alternates, plus `robots.txt`.
     4. **Localized JSON-LD Structured Data**: `WebApplication` (`price: "0"`), `FAQPage`, and `BreadcrumbList` in each page's native language for rich search snippets.
     5. **Real-path Language Switcher**: Switching language navigates to the exact localized full path (`/mic/` ↔ `/vi/mic/`) without any `#` fragment.

---

## 2. Short URL Map (30 Web Utility Tools)

Default English lives at `/<slug>/`; localized editions live at `/<lang>/<slug>/` (e.g., `/vi/mic/`, `/es/json/`, `/ja/fft/`).

### A. Audio & Video / Media Tools *(High-Value Niche)*
| Short Path | Tool Name | Core Browser Tech |
| --- | --- | --- |
| `/mic/` | Online Microphone Tester | Web Audio API (`getUserMedia`, AnalyserNode, RMS/Peak dBFS, clipping, latency) |
| `/fft/` | Audio Spectrum Analyzer | Web Audio API + Canvas 2D (real-time FFT, waterfall spectrogram, PNG export) |
| `/ffmpeg/` | FFmpeg Command Builder | Pure TS (visual presets: trim, compress, convert, GIF, scale, extract audio) |
| `/speaker/` | Speaker & Headphones Tester | Web Audio API (L/R stereo check, 20 Hz–20 kHz sweep, bass & phase test) |
| `/tone/` | Tone & Noise Generator | Web Audio API (sine/square/tri/saw + white/pink/brown noise) |
| `/srt/` | Subtitle (SRT/VTT) Toolbox | Pure TS (time-shift sync, SRT ↔ VTT ↔ ASS convert, encoding fix) |
| `/audio/` | Audio Toolbox | Web Audio API / AudioBuffer (WAV convert, resample, mono/stereo mix, metadata) |
| `/media/` | Media / Codec Inspector | MP4Box.js / MediaInfo WASM (H.264/H.265/AV1, FPS, bitrate, audio tracks) |

### B. Developer & Data Tools
| Short Path | Tool Name | Core Browser Tech |
| --- | --- | --- |
| `/json/` | JSON Toolbox | Pure TS (format, validate, minify, tree view, diff, JSON ↔ YAML/CSV/XML) |
| `/csv/` | CSV & Excel Converter | Pure TS + SheetJS/XLSX (auto-delimiter, locale fix, preview, JSON/XLSX) |
| `/regex/` | Regex Playground | Pure TS (live highlights, capture groups, plain-English explainer, cheat sheet) |
| `/log/` | Log Analyzer | Streaming FileReader (filter ERROR/WARN, timestamps, group similar errors, export) |
| `/jwt/` | JWT & Encoding Toolbox | Web Crypto API (JWT decode, Base64/URL/Hex, SHA-256/512, UUID/ULID) |
| `/diff/` | Text & Code Diff Viewer | Pure TS (side-by-side & unified diff, ignore whitespace) |
| `/cron/` | Cron Expression Builder | Pure TS (visual picker, human description, next 10 run times UTC/local) |
| `/sql/` | SQL Formatter & SQLite Viewer | `sql.js` WASM (format SQL + browse local `.db`/`.sqlite` files in-browser) |
| `/api/` | API / cURL Builder | Pure TS + `fetch` (HTTP request builder, headers/auth, cURL import/export) |

### C. Network & Realtime Diagnostics
| Short Path | Tool Name | Core Browser Tech |
| --- | --- | --- |
| `/ip/` | IP & Subnet Calculator | Pure TS (IPv4/IPv6 CIDR, mask, host range, visual subnet splitter) |
| `/webrtc/` | WebRTC / Camera & ICE Tester | `RTCPeerConnection` + `getUserMedia` (STUN/TURN candidates, cam FPS/res) |
| `/sip/` | SIP / SDP / RTP Inspector | Pure TS (parse SDP codecs, ICE lines, SIP ladder call-flow SVG) |

### D. Image, PDF & File Utilities
| Short Path | Tool Name | Core Browser Tech |
| --- | --- | --- |
| `/img/` | Image Toolbox | Canvas / OffscreenCanvas (batch resize, compress, crop, PNG/JPG/WebP, strip EXIF) |
| `/pdf/` | PDF Local Toolbox | `pdf-lib` (merge, split, rotate, reorder pages — 100% local) |
| `/svg/` | SVG Optimizer & Icon Pack | Pure TS + Canvas (optimize SVG, preview 16–512 px, export PNG/ICO favicon pack) |
| `/qr/` | QR Code Studio | Pure TS Canvas/SVG (URL, Wi-Fi, vCard, custom colors, SVG/PNG export) |
| `/color/` | Color & CSS Palette Tool | Pure TS (HEX/RGB/HSL/OKLCH, WCAG contrast checker, gradients) |

### E. Everyday & Productivity Utilities
| Short Path | Tool Name | Core Browser Tech |
| --- | --- | --- |
| `/time/` | Time & Timestamp Toolbox | `Intl.DateTimeFormat` (Unix epoch, ISO 8601, world timezones, date diff) |
| `/pass/` | Password & Passphrase Gen | `crypto.getRandomValues` (high-entropy passwords, passphrases, strength) |
| `/unit/` | Unit & Data Size Converter | Pure TS (Bytes/KiB/MiB/Mbps transfer time + length/weight/temp) |
| `/md/` | Markdown Editor & PDF | `marked` + Print CSS (live split preview, clean PDF export) |
| `/expense/` | Simple Expense Tracker | `localStorage` + Canvas charts (offline budget tracker + CSV export) |

---

## 3. Repository & Build Structure

```text
miniWebUtiliies/
├── index.html                  # App shell template
├── package.json                # Vite + TypeScript + prerender build
├── vite.config.ts              # Configurable BASE_PATH (GitHub Pages or custom domain)
├── docs/
│   └── PROJECT_PLAN.md         # This plan
├── scripts/
│   ├── prerender.mjs           # Generates dist/<slug>/index.html, dist/<lang>/<slug>/index.html,
│   │                           # sitemap.xml (with hreflang), robots.txt, 404.html
│   └── validate-i18n.mjs       # Ensures every tool has metadata in all 12 languages
├── src/
│   ├── main.ts                 # App boot, dynamic tool loader (code-split per tool!)
│   ├── router.ts               # Full-path History API router (zero '#' fragments)
│   ├── config.ts               # Site name, Buy Me a Coffee URL, supported locales
│   ├── styles.css              # Design system (dark/light theme, responsive grid)
│   ├── i18n/
│   │   ├── locales.ts          # 12 language definitions + RTL support
│   │   ├── ui.ts               # Common UI strings (nav, search, BMC, privacy badge)
│   │   └── tools/              # Localized title, description, keywords, guide, FAQ per tool
│   ├── components/
│   │   ├── layout.ts           # Header, language switcher, theme toggle, footer
│   │   ├── welcome.ts          # Beautiful ExcelTAD-style welcome hub + search/filter
│   │   └── coffee.ts           # Buy Me a Coffee header button + inline gratitude banner
│   └── tools/                  # Lazy-loaded tool modules (code-split via dynamic import)
│       ├── registry.ts         # Central tool catalog (slug, category, icon, loader)
│       ├── mic.ts
│       ├── fft.ts
│       ├── json.ts
│       ├── csv.ts
│       ├── ffmpeg.ts
│       └── ...
└── .github/workflows/
    └── deploy.yml              # Auto-build & deploy static dist/ to GitHub Pages
```

> **Performance Note:** Each tool in `src/tools/` is dynamically imported (`() => import('./mic')`), so visiting `/json/` only downloads the tiny JSON tool bundle — never the audio or PDF libraries.

---

## 4. Phased Implementation Roadmap

### Phase 0 — Foundation, Welcome Hub & Multilingual SEO Engine
- Scaffold Vite + TypeScript + strict CSS design system (dark & light themes).
- Build `src/router.ts` (full-path routing, trailing slash normalization, zero `#`).
- Build beautiful **Welcome Page** (hero, instant search, category filter, tool cards, privacy badges, recently used).
- Build **Buy Me a Coffee** component (`src/components/coffee.ts`) integrated into every page.
- Build **12-language i18n layer** + `scripts/prerender.mjs` (emits real HTML for every `(lang, route)`, `hreflang`, JSON-LD, `sitemap.xml`, `robots.txt`, `404.html`).
- Add GitHub Actions workflow for automatic GitHub Pages deployment.

### Phase 1 — Wave 1 Launch (5 High-Impact Tools)
1. `/mic/` — Online Microphone Tester
2. `/fft/` — Audio Spectrum Analyzer
3. `/json/` — JSON Toolbox
4. `/csv/` — CSV & Excel Converter
5. `/ffmpeg/` — FFmpeg Command Builder

### Phase 2 — Wave 2 (Everyday High-Traffic Local Tools)
6. `/img/` — Image Toolbox
7. `/pdf/` — PDF Local Toolbox
8. `/qr/` — QR Code Studio
9. `/time/` — Time & Timestamp Toolbox
10. `/pass/` — Password & Passphrase Generator

### Phase 3 — Wave 3 (Developer & Realtime Pro Tools)
11. `/regex/` — Regex Playground
12. `/log/` — Log Analyzer
13. `/jwt/` — JWT & Encoding Toolbox
14. `/diff/` — Text & Code Diff Viewer
15. `/cron/` — Cron Expression Builder
16. `/ip/` — IP & Subnet Calculator
17. `/webrtc/` — WebRTC / Camera & ICE Tester
18. `/sip/` — SIP / SDP / RTP Inspector

### Phase 4 — Wave 4 (Remaining Media & Productivity Tools)
19. `/speaker/`, 20. `/tone/`, 21. `/srt/`, 22. `/audio/`, 23. `/media/`, 24. `/svg/`, 25. `/color/`, 26. `/sql/`, 27. `/api/`, 28. `/md/`, 29. `/unit/`, 30. `/expense/`.
