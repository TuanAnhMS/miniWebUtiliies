import './styles.css';
import { SITE_NAME } from './config';
import { getToolMeta, getUI, LOCALES, TOOLS } from './i18n/data.mjs';
import { bindLayoutEvents, footerHtml, headerHtml } from './components/layout';
import { esc } from './components/coffee';
import { iconSvg } from './components/icons';
import { recordRecentTool, renderAbout, renderWelcome } from './components/welcome';
import { parseRoute, routeUrl, startRouter } from './router';
import type { CleanupFn } from './tools/mic';

// Lazy dynamic imports so each tool is code-split into its own tiny chunk!
const TOOL_LOADERS: Record<string, () => Promise<{ mount: (el: HTMLElement) => CleanupFn }>> = {
  mic: () => import('./tools/mic'),
  fft: () => import('./tools/fft'),
  json: () => import('./tools/json'),
  csv: () => import('./tools/csv'),
  ffmpeg: () => import('./tools/ffmpeg'),
};

let activeCleanup: CleanupFn | null = null;
let renderSeq = 0;

function applyDocumentMeta(locale: string, title: string, desc: string) {
  const loc = LOCALES.find((l) => l.code === locale) ?? LOCALES[0];
  document.documentElement.lang = loc.code;
  document.documentElement.dir = loc.dir;
  document.title = title;
  let meta = document.querySelector('meta[name="description"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'description');
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', desc);
}

async function render() {
  const seq = ++renderSeq;
  if (activeCleanup) {
    try {
      activeCleanup();
    } catch {}
    activeCleanup = null;
  }

  const { locale, slug } = parseRoute();
  const ui = getUI(locale);
  const app = document.getElementById('app')!;
  const tool = TOOLS.find((t) => t.slug === slug);

  app.innerHTML = `
    ${headerHtml(locale, slug)}
    <main id="main-content"></main>
    ${footerHtml(locale, slug)}
  `;
  bindLayoutEvents(slug);

  const main = document.getElementById('main-content')!;

  if (slug === '') {
    applyDocumentMeta(locale, `${SITE_NAME} — ${ui.heroTitle}`, ui.siteDesc);
    renderWelcome(main, locale);
    return;
  }

  if (slug === 'about') {
    applyDocumentMeta(locale, `${ui.aboutTitle} — ${SITE_NAME}`, ui.aboutBody);
    renderAbout(main, locale);
    return;
  }

  if (tool && TOOL_LOADERS[tool.slug]) {
    const meta = getToolMeta(tool, locale);
    applyDocumentMeta(locale, `${meta.seoTitle} | ${SITE_NAME}`, meta.seoDesc);
    recordRecentTool(tool.slug);

    main.innerHTML = `
      <div class="container tool-page">
        <a class="back-link" href="${routeUrl(locale, '')}">← ${esc(ui.backHome)}</a>
        <div class="tool-head">
          <div>
            <h1>${esc(meta.name)}</h1>
            <p>${esc(meta.shortDesc)}</p>
          </div>
          <span class="privacy-pill">${iconSvg('shield', 14)} ${esc(ui.privacyNote)}</span>
        </div>
        <div class="workspace" id="tool-root"><p class="status-msg">Loading...</p></div>
        <div class="seo-sections">
          <section class="prose-card">
            <h2>${esc(ui.guideTitle)}</h2>
            <ol>${meta.guide.map((g) => `<li>${esc(g)}</li>`).join('')}</ol>
          </section>
          <section class="prose-card">
            <h2>${esc(ui.faqTitle)}</h2>
            <dl>${meta.faqs.map((f) => `<div class="faq-item"><dt>${esc(f.q)}</dt><dd>${esc(f.a)}</dd></div>`).join('')}</dl>
          </section>
        </div>
      </div>
    `;

    const mod = await TOOL_LOADERS[tool.slug]();
    if (seq !== renderSeq) return; // navigated away while loading
    const rootEl = document.getElementById('tool-root');
    if (rootEl) activeCleanup = mod.mount(rootEl);
    return;
  }

  // Fallback for unknown route
  applyDocumentMeta(locale, `404 — ${SITE_NAME}`, ui.siteDesc);
  main.innerHTML = `
    <div class="container page-narrow">
      <div class="prose-card">
        <h1>404</h1>
        <p>${esc(ui.noResults)}</p>
        <p><a class="btn btn-primary" href="${routeUrl(locale, '')}">${esc(ui.backHome)}</a></p>
      </div>
    </div>
  `;
}

startRouter(() => {
  void render();
});
void render();
