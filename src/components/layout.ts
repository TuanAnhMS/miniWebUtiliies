import { GITHUB_URL, SITE_NAME } from '../config';
import { getUI, LOCALES } from '../i18n/data.mjs';
import { navigate, routeUrl } from '../router';
import { coffeeBannerHtml, coffeeButtonHtml, esc } from './coffee';
import { iconSvg } from './icons';

export function headerHtml(locale: string, slug: string): string {
  const ui = getUI(locale);
  const homeHref = routeUrl(locale, '');
  const aboutHref = routeUrl(locale, 'about');
  const langOptions = LOCALES.map(
    (l) => `<option value="${l.code}" ${l.code === locale ? 'selected' : ''}>${esc(l.native)}</option>`
  ).join('');

  return `<header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="${homeHref}">
        <span class="brand-mark" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0ea5e9"/><path d="M16 42L24 22l8 14 8-14 8 20" fill="none" stroke="white" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>
        <span class="brand-name">${SITE_NAME}</span>
      </a>
      <nav class="header-nav" aria-label="Primary">
        <a class="nav-link ${slug === '' ? 'active' : ''}" href="${homeHref}">${esc(ui.allTools)}</a>
        <a class="nav-link ${slug === 'about' ? 'active' : ''}" href="${aboutHref}">${esc(ui.about)}</a>
        <div class="lang-wrap">
          <label class="sr-only" for="lang-select">${esc(ui.langSwitch)}</label>
          <select id="lang-select" class="lang-select" aria-label="${esc(ui.langSwitch)}">${langOptions}</select>
        </div>
        <button type="button" id="theme-toggle" class="icon-btn" title="${esc(ui.themeToggle)}" aria-label="${esc(ui.themeToggle)}">
          ${iconSvg('moon', 18)}
        </button>
        ${coffeeButtonHtml(locale, true)}
      </nav>
    </div>
  </header>`;
}

export function footerHtml(locale: string, slug: string): string {
  const ui = getUI(locale);
  const langLinks = LOCALES.map(
    (l) => `<a class="footer-lang ${l.code === locale ? 'active' : ''}" href="${routeUrl(l.code, slug)}" hreflang="${l.code}">${esc(l.native)}</a>`
  ).join('');

  return `<footer class="site-footer">
    <div class="container">
      ${coffeeBannerHtml(locale)}
      <div class="footer-langs" aria-label="Languages">${langLinks}</div>
      <div class="footer-bottom">
        <span>${iconSvg('shield', 14)} ${esc(ui.privacyNote)}</span>
        <span>
          <a href="${routeUrl(locale, 'about')}">${esc(ui.about)}</a> ·
          <a href="${GITHUB_URL}" target="_blank" rel="noopener noreferrer">GitHub</a>
        </span>
      </div>
    </div>
  </footer>`;
}

export function bindLayoutEvents(slug: string) {
  const select = document.getElementById('lang-select') as HTMLSelectElement | null;
  select?.addEventListener('change', () => {
    navigate(select.value, slug);
  });

  const btn = document.getElementById('theme-toggle');
  const syncThemeIcon = () => {
    const isLight = document.documentElement.dataset.theme === 'light';
    if (btn) btn.innerHTML = iconSvg(isLight ? 'moon' : 'sun', 18);
  };
  syncThemeIcon();
  btn?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('mwu:theme', next);
    } catch {}
    syncThemeIcon();
  });
}
