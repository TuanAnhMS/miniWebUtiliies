import React, { lazy, Suspense, useEffect, useState } from 'react';
import { SITE_NAME } from './config';
import { getToolMeta, getUI, LOCALES, TOOLS } from './i18n/data.mjs';
import { Icon } from './components/Icons';
import { Footer, Header } from './components/Layout';
import { AboutPage, recordRecentTool, Welcome } from './components/Welcome';
import { parseRoute, routeUrl, startRouter } from './router';

const TOOL_COMPONENTS: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
  mic: lazy(() => import('./tools/MicTool')),
  fft: lazy(() => import('./tools/FftTool')),
  json: lazy(() => import('./tools/JsonTool')),
  csv: lazy(() => import('./tools/CsvTool')),
  ffmpeg: lazy(() => import('./tools/FfmpegTool')),
};

export function App() {
  const [route, setRoute] = useState(() => parseRoute());

  useEffect(() => {
    startRouter(() => setRoute(parseRoute()));
  }, []);

  const { locale, slug } = route;
  const ui = getUI(locale);
  const tool = TOOLS.find((t) => t.slug === slug);
  const ToolComp = tool ? TOOL_COMPONENTS[tool.slug] : undefined;

  useEffect(() => {
    const loc = LOCALES.find((l) => l.code === locale) ?? LOCALES[0];
    document.documentElement.lang = loc.code;
    document.documentElement.dir = loc.dir;

    let title = `${SITE_NAME} — ${ui.heroTitle}`;
    let desc = ui.siteDesc;
    if (slug === 'about') {
      title = `${ui.aboutTitle} — ${SITE_NAME}`;
      desc = ui.aboutBody;
    } else if (tool) {
      const meta = getToolMeta(tool, locale);
      title = `${meta.seoTitle} | ${SITE_NAME}`;
      desc = meta.seoDesc;
      recordRecentTool(tool.slug);
    }
    document.title = title;
    let m = document.querySelector('meta[name="description"]');
    if (!m) {
      m = document.createElement('meta');
      m.setAttribute('name', 'description');
      document.head.appendChild(m);
    }
    m.setAttribute('content', desc);
  }, [locale, slug, tool, ui]);

  return (
    <>
      <Header locale={locale} slug={slug} />
      <main id="main-content">
        {slug === '' && <Welcome locale={locale} />}
        {slug === 'about' && <AboutPage locale={locale} />}
        {tool && ToolComp && (() => {
          const meta = getToolMeta(tool, locale);
          return (
            <div className="container tool-page">
              <a className="back-link" href={routeUrl(locale, '')}>
                ← {ui.backHome}
              </a>
              <div className="tool-head">
                <div>
                  <h1>{meta.name}</h1>
                  <p>{meta.shortDesc}</p>
                </div>
                <span className="privacy-pill">
                  <Icon name="shield" size={14} /> {ui.privacyNote}
                </span>
              </div>
              <div className="workspace">
                <Suspense fallback={<p className="status-msg">Loading...</p>}>
                  <ToolComp />
                </Suspense>
              </div>
              <div className="seo-sections">
                <section className="prose-card">
                  <h2>{ui.guideTitle}</h2>
                  <ol>
                    {meta.guide.map((g, i) => (
                      <li key={i}>{g}</li>
                    ))}
                  </ol>
                </section>
                <section className="prose-card">
                  <h2>{ui.faqTitle}</h2>
                  <dl>
                    {meta.faqs.map((f, i) => (
                      <div key={i} className="faq-item">
                        <dt>{f.q}</dt>
                        <dd>{f.a}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              </div>
            </div>
          );
        })()}
        {slug !== '' && slug !== 'about' && !tool && (
          <div className="container page-narrow">
            <div className="prose-card">
              <h1>404</h1>
              <p>{ui.noResults}</p>
              <p>
                <a className="btn btn-primary" href={routeUrl(locale, '')}>
                  {ui.backHome}
                </a>
              </p>
            </div>
          </div>
        )}
      </main>
      <Footer locale={locale} slug={slug} />
    </>
  );
}
