# MiniWebUtilities

Free, bright, fast, **100% browser-only** React + TypeScript mini web utility tools — zero backend, zero file uploads, zero login, PWA-ready for Mobile & Desktop, and Tauri 2 compatible for Linux/Mobile native builds.

## Highlights
- **Modern Bright Light-First UI/UX** (with instant dark-mode toggle).
- **100% Local-First + PWA:** Runs offline and locally in your browser; zero server uploads.
- **Short Full-Path URLs (Zero `#` Fragments):** `/mic/`, `/fft/`, `/json/`, `/csv/`, `/ffmpeg/` + localized paths `/vi/mic/`, `/ja/json/`, etc.
- **12-Language Static SEO Prerendering:** Pre-rendered static HTML for every tool × 12 languages, full `hreflang` cross-links, localized JSON-LD (`WebApplication` + `FAQPage`), `sitemap.xml`, and `robots.txt`.
- **Buy Me a Coffee on Every Page:** Header button + inline gratitude banner configured centrally in `src/config.ts`.

## Docker-First Workflow (Nothing Needed on Host)
```bash
make image     # Build miniwebutilities-dev:latest (Node 22)
make deps      # Install npm packages inside Docker
make build     # Typecheck + Vite build + 12-language SEO prerender inside Docker
make build-gh  # Build for GitHub Pages (/miniWebUtiliies/) inside Docker
make preview   # Serve built dist/ inside Docker at http://localhost:4173
make dev       # Live Vite dev server inside Docker at http://localhost:5173
```

See [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) for the full 30-tool roadmap.
