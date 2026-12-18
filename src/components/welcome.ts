import { CATEGORIES, getToolMeta, getUI, TOOLS, UPCOMING_TOOLS } from '../i18n/data.mjs';
import { routeUrl } from '../router';
import { esc } from './coffee';
import { iconSvg } from './icons';

const RECENT_KEY = 'mwu:recent';

export function recordRecentTool(slug: string) {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const next = [slug, ...list.filter((x) => x !== slug)].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {}
}

function getRecentTools(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function renderWelcome(container: HTMLElement, locale: string) {
  const ui = getUI(locale);
  const recentSlugs = getRecentTools().filter((s) => TOOLS.some((t) => t.slug === s));

  container.innerHTML = `
    <section class="hero">
      <div class="container hero-inner">
        <div class="hero-badge">${iconSvg('shield', 15)} <span>${esc(ui.heroBadge)}</span></div>
        <h1 class="hero-title">${esc(ui.heroTitle)}<br><span class="hero-highlight">${esc(ui.heroHighlight)}</span></h1>
        <p class="hero-sub">${esc(ui.heroSub)}</p>
        <div class="search-box">
          <span class="search-icon">${iconSvg('search', 18)}</span>
          <input id="tool-search" type="search" placeholder="${esc(ui.searchPlaceholder)}" autocomplete="off" />
        </div>
        <div class="cat-pills" id="cat-pills" role="tablist">
          ${CATEGORIES.map(
            (c) => `<button type="button" class="cat-pill ${c.id === 'all' ? 'active' : ''}" data-cat="${c.id}" role="tab">
              ${iconSvg(c.icon, 15)} <span>${esc(ui[`cat_${c.id}`] ?? c.id)}</span>
            </button>`
          ).join('')}
        </div>
      </div>
    </section>

    <div class="container">
      ${
        recentSlugs.length
          ? `<section class="recent-bar">
              <span class="recent-label">${esc(ui.recentTitle)}:</span>
              <div class="recent-links">
                ${recentSlugs
                  .map((s) => {
                    const t = TOOLS.find((x) => x.slug === s)!;
                    const m = getToolMeta(t, locale);
                    return `<a class="recent-chip" href="${routeUrl(locale, t.slug)}">${iconSvg(t.icon, 14)} ${esc(m.name)}</a>`;
                  })
                  .join('')}
              </div>
            </section>`
          : ''
      }

      <section class="tools-section">
        <div class="tools-grid" id="live-grid"></div>
        <p class="empty-msg" id="empty-msg" hidden>${esc(ui.noResults)}</p>
      </section>

      <section class="roadmap-section">
        <div class="section-head">
          <h2>${esc(ui.roadmapTitle)}</h2>
          <p>${esc(ui.roadmapSub)}</p>
        </div>
        <div class="tools-grid upcoming-grid" id="upcoming-grid"></div>
      </section>
    </div>
  `;

  let activeCat = 'all';
  let query = '';

  const liveGrid = container.querySelector('#live-grid') as HTMLElement;
  const upcomingGrid = container.querySelector('#upcoming-grid') as HTMLElement;
  const emptyMsg = container.querySelector('#empty-msg') as HTMLElement;

  const draw = () => {
    const q = query.trim().toLowerCase();

    const filteredLive = TOOLS.filter((t) => {
      if (activeCat !== 'all' && t.category !== activeCat) return false;
      if (!q) return true;
      const m = getToolMeta(t, locale);
      const en = t.i18n.en;
      return `${t.slug} ${m.name} ${m.shortDesc} ${m.keywords} ${en.name} ${en.keywords}`.toLowerCase().includes(q);
    });

    liveGrid.innerHTML = filteredLive
      .map((t) => {
        const m = getToolMeta(t, locale);
        return `<a class="tool-card" href="${routeUrl(locale, t.slug)}" style="--card-accent:${t.accent}">
          <div class="tool-card-top">
            <span class="tool-icon">${iconSvg(t.icon, 22)}</span>
            <span class="badge badge-live">${esc(ui.liveBadge)}</span>
          </div>
          <h3>${esc(m.name)}</h3>
          <p>${esc(m.shortDesc)}</p>
          <div class="tool-card-foot">
            <code class="slug-pill">/${t.slug}/</code>
            <span class="open-cta">${esc(ui.openTool)} →</span>
          </div>
        </a>`;
      })
      .join('');

    emptyMsg.hidden = filteredLive.length > 0;

    const filteredSoon = UPCOMING_TOOLS.filter((t) => {
      if (activeCat !== 'all' && t.category !== activeCat) return false;
      if (!q) return true;
      return `${t.slug} ${t.name} ${t.desc}`.toLowerCase().includes(q);
    });

    upcomingGrid.innerHTML = filteredSoon
      .map(
        (t) => `<div class="tool-card tool-card-soon">
          <div class="tool-card-top">
            <span class="tool-icon">${iconSvg(t.icon, 20)}</span>
            <span class="badge badge-soon">${esc(ui.soonBadge)}</span>
          </div>
          <h3>${esc(t.name)}</h3>
          <p>${esc(t.desc)}</p>
          <div class="tool-card-foot">
            <code class="slug-pill">/${t.slug}/</code>
          </div>
        </div>`
      )
      .join('');
  };

  draw();

  const searchInput = container.querySelector('#tool-search') as HTMLInputElement;
  searchInput.addEventListener('input', () => {
    query = searchInput.value;
    draw();
  });

  container.querySelectorAll<HTMLButtonElement>('.cat-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat ?? 'all';
      container.querySelectorAll('.cat-pill').forEach((b) => b.classList.toggle('active', b === btn));
      draw();
    });
  });
}

export function renderAbout(container: HTMLElement, locale: string) {
  const ui = getUI(locale);
  container.innerHTML = `
    <div class="container page-narrow">
      <a class="back-link" href="${routeUrl(locale, '')}">← ${esc(ui.backHome)}</a>
      <article class="prose-card">
        <h1>${esc(ui.aboutTitle)}</h1>
        <p>${esc(ui.aboutBody)}</p>
        <div class="trust-grid">
          <div class="trust-item"><strong>100% Client-Side</strong><p>${esc(ui.privacyNote)}</p></div>
          <div class="trust-item"><strong>Zero Tracking &amp; No Login</strong><p>Open any short URL and start working immediately.</p></div>
          <div class="trust-item"><strong>Open Source</strong><p>Built with lightweight TypeScript &amp; Web APIs — no bloated frameworks.</p></div>
        </div>
      </article>
    </div>
  `;
}
