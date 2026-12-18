// Full-path History API router — zero '#' fragments!
// Default English lives at `/<slug>/` (and `/`); other languages live at `/<lang>/<slug>/` (and `/<lang>/`).

import { DEFAULT_LOCALE } from './config';
import { LOCALE_CODES } from './i18n/data.mjs';

export const BASE = import.meta.env.BASE_URL;

export interface ParsedRoute {
  locale: string;
  slug: string; // '' for home, 'about', or a tool slug like 'mic', 'json'
}

export function routeUrl(locale: string, slug = ''): string {
  const cleanSlug = slug.replace(/^\/+|\/+$/g, '');
  const parts: string[] = [];
  if (locale && locale !== DEFAULT_LOCALE && LOCALE_CODES.includes(locale)) {
    parts.push(locale);
  }
  if (cleanSlug) parts.push(cleanSlug);
  return parts.length ? `${BASE}${parts.join('/')}/` : BASE;
}

export function parseRoute(pathname = location.pathname): ParsedRoute {
  const rel = pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname.replace(/^\//, '');
  const segs = rel
    .replace(/(^|\/)index\.html$/, '')
    .split('/')
    .filter(Boolean)
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    });

  if (segs.length === 0) return { locale: DEFAULT_LOCALE, slug: '' };

  if (LOCALE_CODES.includes(segs[0])) {
    return { locale: segs[0], slug: segs[1] ?? '' };
  }
  return { locale: DEFAULT_LOCALE, slug: segs[0] };
}

type Listener = () => void;
let onRoute: Listener = () => undefined;

export function navigate(locale: string, slug = '', replace = false) {
  const url = routeUrl(locale, slug);
  if (!replace && url === location.pathname) return;
  history[replace ? 'replaceState' : 'pushState'](null, '', url);
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  onRoute();
}

export function startRouter(render: Listener) {
  onRoute = render;

  addEventListener('popstate', () => {
    onRoute();
  });

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.('a');
    if (!a || !a.href || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const url = new URL(a.href);
    if (url.origin !== location.origin || !url.pathname.startsWith(BASE)) return;
    if (/\.[a-z0-9]+$/i.test(url.pathname)) return;
    e.preventDefault();
    const targetPath = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;
    if (targetPath === location.pathname) return;
    history.pushState(null, '', `${targetPath}${url.search}`);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    onRoute();
  });
}
