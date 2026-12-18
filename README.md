# MiniWebUtilities

Free, fast, **100% browser-only** web utility tools — zero backend, zero file uploads, zero login, zero ads.

## Features
- **100% Local-First:** Every tool runs strictly in your browser using Web APIs (Web Audio API, Canvas, Clipboard, Blob).
- **Short Full-Path URLs (Zero `#` Fragments):** Clean routes like `/mic/`, `/fft/`, `/json/`, `/csv/`, `/ffmpeg/` with static prerendered HTML.
- **12-Language Global SEO:** Pre-rendered static HTML pages, `hreflang` cross-links, localized JSON-LD (`WebApplication` + `FAQPage`), and multilingual `sitemap.xml` across English, Vietnamese, Spanish, Chinese, Japanese, Korean, French, German, Portuguese, Hindi, Indonesian, and Arabic (RTL).
- **Voluntary Support:** Tasteful **Buy Me a Coffee** button & banner on every page (configured centrally in `src/config.ts`).

## Wave 1 Live Tools
- `/mic/` — Online Microphone Tester (RMS/Peak dBFS, clipping detector, waveform, 5s local test recording)
- `/fft/` — Audio Spectrum Analyzer (Real-time FFT, waterfall spectrogram, peak Hz/note, PNG export)
- `/json/` — JSON Toolbox (Format, validate, minify, sort keys, Diff, JSON → YAML/CSV/XML)
- `/csv/` — CSV & Excel Converter (Auto-delimiter, European decimal fix, table preview, JSON/CSV/Excel export)
- `/ffmpeg/` — FFmpeg Command Builder (Compress, trim, resize, extract audio, GIF, mute)

## Development & Build
```bash
npm install
npm run dev       # local dev server
npm run build     # production build + 12-language static prerender (for custom domain / root /)
npm run build:gh  # production build for GitHub Pages (/miniWebUtiliies/)
```

See [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) for the full 30-tool roadmap.
