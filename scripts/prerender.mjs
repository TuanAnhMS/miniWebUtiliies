// Post-build static prerenderer for multilingual SEO & zero-'#' full-path URLs.
// Emits real static HTML for every (locale, route), full hreflang cross-links,
// localized JSON-LD (WebApplication + FAQPage), sitemap.xml, robots.txt, and 404.html.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getToolMeta, getUI, LOCALES, TOOLS } from '../src/i18n/data.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const flag = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);

function normalizeBase(b) {
  if (!b || b === './') return '/';
  return `/${b.replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/');
}

const DIST = join(ROOT, flag('outDir') ?? 'dist');
const BASE = normalizeBase(flag('base') ?? process.env.BASE_PATH);
const SITE_URL = (flag('site') ?? process.env.SITE_URL ?? 'https://tuananhms.github.io').replace(/\/+$/, '');
const SITE_NAME = 'MiniWebUtilities';
const BMC_URL = 'https://buymeacoffee.com/tuananhms';

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function routePath(locale, slug = '') {
  const parts = [];
  if (locale !== 'en') parts.push(locale);
  if (slug) parts.push(slug);
  return parts.length ? `${BASE}${parts.join('/')}/` : BASE;
}

function absUrl(locale, slug = '') {
  return `${SITE_URL}${routePath(locale, slug)}`;
}

function hreflangLinks(slug) {
  const links = LOCALES.map(
    (l) => `    <link rel="alternate" hreflang="${l.code}" href="${esc(absUrl(l.code, slug))}" />`
  );
  links.push(`    <link rel="alternate" hreflang="x-default" href="${esc(absUrl('en', slug))}" />`);
  return links.join('\n');
}

function writePage(relFile, html) {
  const full = join(DIST, relFile);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, html, 'utf8');
}

const template = readFileSync(join(DIST, 'index.html'), 'utf8');

function buildHtml({ locale, dir, ogLocale, slug, title, desc, keywords, jsonLd, bodyHtml }) {
  const canonical = absUrl(locale, slug);
  const headExtra = [
    `    <link rel="canonical" href="${esc(canonical)}" />`,
    hreflangLinks(slug),
    keywords ? `    <meta name="keywords" content="${esc(keywords)}" />` : '',
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:site_name" content="${SITE_NAME}" />`,
    `    <meta property="og:locale" content="${ogLocale}" />`,
    `    <meta property="og:title" content="${esc(title)}" />`,
    `    <meta property="og:description" content="${esc(desc)}" />`,
    `    <meta property="og:url" content="${esc(canonical)}" />`,
    `    <meta name="twitter:card" content="summary" />`,
    `    <meta name="twitter:title" content="${esc(title)}" />`,
    `    <meta name="twitter:description" content="${esc(desc)}" />`,
    `    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
  ]
    .filter(Boolean)
    .join('\n');

  return template
    .replace(/<html lang="en">/, `<html lang="${locale}" dir="${dir}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${esc(desc)}" />\n${headExtra}`)
    .replace(/<div id="app"><\/div>/, `<div id="app">${bodyHtml}</div>`);
}

const sitemapEntries = [];
let pageCount = 0;

for (const loc of LOCALES) {
  const ui = getUI(loc.code);
  const langFooter = LOCALES.map(
    (l) => `<a href="${routePath(l.code, '')}" hreflang="${l.code}">${esc(l.native)}</a>`
  ).join(' · ');

  // 1. Home page
  {
    const title = `${SITE_NAME} — ${ui.heroTitle}`;
    const desc = ui.siteDesc;
    const allKeywords = TOOLS.map((t) => getToolMeta(t, loc.code).keywords).join(', ');
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: absUrl(loc.code, ''),
      inLanguage: loc.code,
      description: desc,
    };
    const toolLinks = TOOLS.map((t) => {
      const m = getToolMeta(t, loc.code);
      return `<li><a href="${routePath(loc.code, t.slug)}"><strong>${esc(m.name)}</strong></a> — ${esc(m.shortDesc)}</li>`;
    }).join('');
    const bodyHtml = `<main class="container"><h1>${esc(ui.heroTitle)} — ${esc(ui.heroHighlight)}</h1><p>${esc(ui.heroSub)}</p><ul>${toolLinks}</ul><p><a href="${BMC_URL}">${esc(ui.coffeeBtn)}</a></p><nav>${langFooter}</nav></main>`;
    const file = loc.code === 'en' ? 'index.html' : `${loc.code}/index.html`;
    writePage(file, buildHtml({ locale: loc.code, dir: loc.dir, ogLocale: loc.og, slug: '', title, desc, keywords: allKeywords, jsonLd, bodyHtml }));
    sitemapEntries.push({ locale: loc.code, slug: '', priority: '1.0' });
    pageCount++;
  }

  // 2. About page
  {
    const title = `${ui.aboutTitle} — ${SITE_NAME}`;
    const desc = ui.aboutBody;
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: ui.aboutTitle,
      url: absUrl(loc.code, 'about'),
      inLanguage: loc.code,
      description: desc,
    };
    const bodyHtml = `<main class="container"><h1>${esc(ui.aboutTitle)}</h1><p>${esc(ui.aboutBody)}</p><p><a href="${BMC_URL}">${esc(ui.coffeeBtn)}</a></p></main>`;
    const file = loc.code === 'en' ? 'about/index.html' : `${loc.code}/about/index.html`;
    writePage(file, buildHtml({ locale: loc.code, dir: loc.dir, ogLocale: loc.og, slug: 'about', title, desc, keywords: '', jsonLd, bodyHtml }));
    sitemapEntries.push({ locale: loc.code, slug: 'about', priority: '0.5' });
    pageCount++;
  }

  // 3. Every live tool page
  for (const tool of TOOLS) {
    const m = getToolMeta(tool, loc.code);
    const title = `${m.seoTitle} | ${SITE_NAME}`;
    const jsonLd = [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: m.name,
        url: absUrl(loc.code, tool.slug),
        inLanguage: loc.code,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        description: m.seoDesc,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: m.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ];
    const bodyHtml = `<main class="container">
      <a href="${routePath(loc.code, '')}">← ${esc(ui.backHome)}</a>
      <h1>${esc(m.name)}</h1>
      <p>${esc(m.seoDesc)}</p>
      <h2>${esc(ui.guideTitle)}</h2>
      <ol>${m.guide.map((g) => `<li>${esc(g)}</li>`).join('')}</ol>
      <h2>${esc(ui.faqTitle)}</h2>
      <dl>${m.faqs.map((f) => `<dt>${esc(f.q)}</dt><dd>${esc(f.a)}</dd>`).join('')}</dl>
      <p><a href="${BMC_URL}">${esc(ui.coffeeBtn)}</a></p>
    </main>`;
    const file = loc.code === 'en' ? `${tool.slug}/index.html` : `${loc.code}/${tool.slug}/index.html`;
    writePage(file, buildHtml({ locale: loc.code, dir: loc.dir, ogLocale: loc.og, slug: tool.slug, title, desc: m.seoDesc, keywords: m.keywords, jsonLd, bodyHtml }));
    sitemapEntries.push({ locale: loc.code, slug: tool.slug, priority: '0.9' });
    pageCount++;
  }
}

// 404 fallback (serves SPA shell for unknown URLs on GitHub Pages)
writePage('404.html', template.replace(/<title>[^<]*<\/title>/, `<title>404 — ${SITE_NAME}</title>`));

// Multilingual sitemap.xml with xhtml:link hreflang alternates
const today = new Date().toISOString().slice(0, 10);
const urlXml = sitemapEntries
  .map(({ locale, slug, priority }) => {
    const alts = LOCALES.map(
      (l) => `    <xhtml:link rel="alternate" hreflang="${l.code}" href="${esc(absUrl(l.code, slug))}"/>`
    ).join('\n');
    return `  <url>
    <loc>${esc(absUrl(locale, slug))}</loc>
    <lastmod>${today}</lastmod>
    <priority>${priority}</priority>
${alts}
    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(absUrl('en', slug))}"/>
  </url>`;
  })
  .join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlXml}
</urlset>
`;
writePage('sitemap.xml', sitemap);

// robots.txt
const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}${BASE}sitemap.xml
`;
writePage('robots.txt', robots);

console.log(`prerender: wrote ${pageCount} localized HTML pages (${LOCALES.length} languages), sitemap.xml, robots.txt, and 404.html into ${DIST}`);
