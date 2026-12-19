import React, { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, getToolMeta, getUI, TOOLS, UPCOMING_TOOLS } from '../i18n/data.mjs';
import { getRandomWish } from '../i18n/wishes';
import { routeUrl } from '../router';
import { Icon } from './Icons';

const RECENT_KEY = 'mwu:recent';

export function recordRecentTool(slug: string) {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(RECENT_KEY, JSON.stringify([slug, ...list.filter((x) => x !== slug)].slice(0, 5)));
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

export function Welcome({ locale }: { locale: string }) {
  const ui = getUI(locale);
  const [activeCat, setActiveCat] = useState('all');
  const [query, setQuery] = useState('');
  const [wish, setWish] = useState(() => getRandomWish(locale));

  useEffect(() => {
    setWish(getRandomWish(locale));
  }, [locale]);

  const recentSlugs = useMemo(
    () => getRecentTools().filter((s) => TOOLS.some((t) => t.slug === s)),
    []
  );

  const q = query.trim().toLowerCase();

  const filteredLive = useMemo(
    () =>
      TOOLS.filter((t) => {
        if (activeCat !== 'all' && t.category !== activeCat) return false;
        if (!q) return true;
        const m = getToolMeta(t, locale);
        const en = t.i18n.en;
        return `${t.slug} ${m.name} ${m.shortDesc} ${m.keywords} ${en.name} ${en.keywords}`.toLowerCase().includes(q);
      }),
    [activeCat, q, locale]
  );

  const filteredSoon = useMemo(
    () =>
      UPCOMING_TOOLS.filter((t) => {
        if (activeCat !== 'all' && t.category !== activeCat) return false;
        if (!q) return true;
        return `${t.slug} ${t.name} ${t.desc}`.toLowerCase().includes(q);
      }),
    [activeCat, q]
  );

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-badge">
            <Icon name="sparkle" size={14} />
            <span>{ui.heroBadge}</span>
          </div>
          <h1 className="hero-title">
            {ui.heroTitle}
            <br />
            <span className="hero-highlight">{ui.heroHighlight}</span>
          </h1>
          <div className="wish-banner" role="status" aria-live="polite">
            <span className="wish-icon" aria-hidden="true">{wish.icon}</span>
            <p className="wish-text">{wish.text}</p>
            <button
              type="button"
              className="wish-refresh"
              title="Another wish"
              aria-label="Another wish"
              onClick={() => setWish(getRandomWish(locale))}
            >
              ✨
            </button>
          </div>

          <div className="search-box">
            <span className="search-icon">
              <Icon name="search" size={18} />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              autoComplete="off"
            />
          </div>

          <div className="cat-pills" role="tablist">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={activeCat === c.id}
                className={`cat-pill ${activeCat === c.id ? 'active' : ''}`}
                onClick={() => setActiveCat(c.id)}
              >
                <Icon name={c.icon} size={15} />
                <span>{ui[`cat_${c.id}`] ?? c.id}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="container">
        {recentSlugs.length > 0 && (
          <section className="recent-bar">
            <span className="recent-label">{ui.recentTitle}:</span>
            <div className="recent-links">
              {recentSlugs.map((s) => {
                const t = TOOLS.find((x) => x.slug === s)!;
                const m = getToolMeta(t, locale);
                return (
                  <a key={s} className="recent-chip" href={routeUrl(locale, t.slug)}>
                    <Icon name={t.slug} size={15} />
                    <span>{m.name}</span>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        <section className="tools-section">
          <div className="tools-grid">
            {filteredLive.map((t) => {
              const m = getToolMeta(t, locale);
              return (
                <a
                  key={t.slug}
                  className="tool-card"
                  href={routeUrl(locale, t.slug)}
                  style={{ '--card-accent': t.accent } as React.CSSProperties}
                >
                  <div className="tool-card-top">
                    <span className="tool-icon">
                      <Icon name={t.slug} size={26} />
                    </span>
                    <span className="badge badge-live">{ui.liveBadge}</span>
                  </div>
                  <h3>{m.name}</h3>
                  <p>{m.shortDesc}</p>
                  <div className="tool-card-foot">
                    <span className="cat-tag">{ui[`cat_${t.category}`] ?? t.category}</span>
                    <span className="open-cta">{ui.openTool} →</span>
                  </div>
                </a>
              );
            })}
          </div>
          {filteredLive.length === 0 && <p className="empty-msg">{ui.noResults}</p>}
        </section>

        {filteredSoon.length > 0 && (
          <section className="roadmap-section">
            <div className="section-head">
              <h2>{ui.roadmapTitle}</h2>
              <p>{ui.roadmapSub}</p>
            </div>
            <div className="tools-grid upcoming-grid">
              {filteredSoon.map((t) => (
                <div key={t.slug} className="tool-card tool-card-soon">
                  <div className="tool-card-top">
                    <span className="tool-icon">
                      <Icon name={t.icon} size={20} />
                    </span>
                    <span className="badge badge-soon">{ui.soonBadge}</span>
                  </div>
                  <h3>{t.name}</h3>
                  <p>{t.desc}</p>
                  <div className="tool-card-foot">
                    <span className="cat-tag">{ui[`cat_${t.category}`] ?? t.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

export function AboutPage({ locale }: { locale: string }) {
  const ui = getUI(locale);
  return (
    <div className="container page-narrow">
      <a className="back-link" href={routeUrl(locale, '')}>
        ← {ui.backHome}
      </a>
      <article className="prose-card">
        <h1>{ui.aboutTitle}</h1>
        <p>{ui.aboutBody}</p>
        <div className="trust-grid">
          <div className="trust-item">
            <strong>100% Client-Side</strong>
            <p>{ui.privacyNote}</p>
          </div>
          <div className="trust-item">
            <strong>Zero Tracking &amp; No Login</strong>
            <p>Open any short URL and start working immediately — works offline as a PWA too.</p>
          </div>
          <div className="trust-item">
            <strong>Built for Web, Mobile &amp; Linux</strong>
            <p>Powered by React + TypeScript with Tauri 2 desktop &amp; mobile portability.</p>
          </div>
        </div>
      </article>
    </div>
  );
}
