import { useEffect, useState } from 'react';
import { GITHUB_URL, SITE_NAME } from '../config';
import { getUI, LOCALES } from '../i18n/data.mjs';
import { navigate, routeUrl } from '../router';
import { CoffeeBanner, CoffeeButton } from './Coffee';
import { Icon } from './Icons';

export function Header({ locale, slug }: { locale: string; slug: string }) {
  const ui = getUI(locale);
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('mwu:theme', theme);
    } catch {}
  }, [theme]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href={routeUrl(locale, '')}>
          <span className="brand-mark" aria-hidden="true">
            <svg width="30" height="30" viewBox="0 0 64 64">
              <defs>
                <linearGradient id="mwuBrand" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#0ea5e9" />
                  <stop offset="1" stopColor="#6366f1" />
                </linearGradient>
              </defs>
              <rect width="64" height="64" rx="16" fill="url(#mwuBrand)" />
              <path
                d="M16 42L24 22l8 14 8-14 8 20"
                fill="none"
                stroke="#ffffff"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="brand-name">{SITE_NAME}</span>
        </a>

        <nav className="header-nav" aria-label="Primary">
          <a className={`nav-link ${slug === '' ? 'active' : ''}`} href={routeUrl(locale, '')}>
            {ui.allTools}
          </a>
          <a className={`nav-link ${slug === 'about' ? 'active' : ''}`} href={routeUrl(locale, 'about')}>
            {ui.about}
          </a>

          <select
            className="lang-select"
            aria-label={ui.langSwitch}
            value={locale}
            onChange={(e) => navigate(e.target.value, slug)}
          >
            {LOCALES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="icon-btn"
            title={ui.themeToggle}
            aria-label={ui.themeToggle}
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          >
            <Icon name={theme === 'light' ? 'moon' : 'sun'} size={18} />
          </button>

          <CoffeeButton locale={locale} compact />
        </nav>
      </div>
    </header>
  );
}

export function Footer({ locale, slug }: { locale: string; slug: string }) {
  const ui = getUI(locale);
  return (
    <footer className="site-footer">
      <div className="container">
        <CoffeeBanner locale={locale} />
        <div className="footer-langs" aria-label="Languages">
          {LOCALES.map((l) => (
            <a
              key={l.code}
              className={`footer-lang ${l.code === locale ? 'active' : ''}`}
              href={routeUrl(l.code, slug)}
              hrefLang={l.code}
            >
              {l.native}
            </a>
          ))}
        </div>
        <div className="footer-bottom">
          <span className="footer-trust">
            <Icon name="shield" size={14} /> {ui.privacyNote}
          </span>
          <span>
            <a href={routeUrl(locale, 'about')}>{ui.about}</a> ·{' '}
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
