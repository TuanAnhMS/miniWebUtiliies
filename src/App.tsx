import React, { lazy, Suspense, useEffect, useState } from 'react';
import { SITE_NAME } from './config';
import { getToolMeta, getUI, LOCALES, TOOLS } from './i18n/data.mjs';
import { CoffeeModal } from './components/Coffee';
import { Icon } from './components/Icons';
import { Footer, Header } from './components/Layout';
import { AboutPage, recordRecentTool, Welcome } from './components/Welcome';
import { parseRoute, routeUrl, startRouter } from './router';

// All 30 tools are lazy-loaded into tiny per-tool chunks!
const TOOL_COMPONENTS: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
  mic: lazy(() => import('./tools/MicTool')),
  fft: lazy(() => import('./tools/FftTool')),
  json: lazy(() => import('./tools/JsonTool')),
  csv: lazy(() => import('./tools/CsvTool')),
  ffmpeg: lazy(() => import('./tools/FfmpegTool')),
  img: lazy(() => import('./tools/ImgTool')),
  pdf: lazy(() => import('./tools/PdfTool')),
  qr: lazy(() => import('./tools/QrTool')),
  time: lazy(() => import('./tools/TimeTool')),
  pass: lazy(() => import('./tools/PassTool')),
  regex: lazy(() => import('./tools/RegexTool')),
  log: lazy(() => import('./tools/LogTool')),
  jwt: lazy(() => import('./tools/JwtTool')),
  diff: lazy(() => import('./tools/DiffTool')),
  cron: lazy(() => import('./tools/CronTool')),
  ip: lazy(() => import('./tools/IpTool')),
  webrtc: lazy(() => import('./tools/WebrtcTool')),
  sip: lazy(() => import('./tools/SipTool')),
  speaker: lazy(() => import('./tools/SpeakerTool')),
  tone: lazy(() => import('./tools/ToneTool')),
  srt: lazy(() => import('./tools/SrtTool')),
  audio: lazy(() => import('./tools/AudioTool')),
  media: lazy(() => import('./tools/MediaTool')),
  svg: lazy(() => import('./tools/SvgTool')),
  color: lazy(() => import('./tools/ColorTool')),
  sql: lazy(() => import('./tools/SqlTool')),
  api: lazy(() => import('./tools/ApiTool')),
  md: lazy(() => import('./tools/MdTool')),
  unit: lazy(() => import('./tools/UnitTool')),
  expense: lazy(() => import('./tools/ExpenseTool')),
  sys: lazy(() => import('./tools/SysMonitorTool')),
};

type PackComp = React.LazyExoticComponent<React.ComponentType<{ slug: string }>>;
const TextPack = lazy(() => import('./tools/packs/TextPack'));
const DevPack = lazy(() => import('./tools/packs/DevPack'));
const SecPack = lazy(() => import('./tools/packs/SecPack'));
const DesignPack = lazy(() => import('./tools/packs/DesignPack'));
const AudioPack = lazy(() => import('./tools/packs/AudioPack'));
const OfficePack = lazy(() => import('./tools/packs/OfficePack'));
const MathPack = lazy(() => import('./tools/packs/MathPack'));
const FinPack = lazy(() => import('./tools/packs/FinPack'));
const NetPack = lazy(() => import('./tools/packs/NetPack'));
const LifePack = lazy(() => import('./tools/packs/LifePack'));

const PACK_MAP: Record<string, PackComp> = Object.fromEntries([
  ...['wc', 'case', 'dedup', 'lorem', 'slug', 'find', 'clean', 'morse', 'fancy', 'read'].map((s) => [s, TextPack]),
  ...['ts', 'yaml', 'xml', 'html', 'env', 'chmod', 'base', 'ascii', 'http', 'git'].map((s) => [s, DevPack]),
  ...['totp', 'aes', 'hmac', 'cert', 'rsa', 'sri', 'checksum', 'redact', 'passcheck', 'csp'].map((s) => [s, SecPack]),
  ...['crop', 'wm', 'meme', 'blur', 'exif', 'ico', 'shadow', 'grid', 'radius', 'sprite'].map((s) => [s, DesignPack]),
  ...['rec', 'trim', 'bpm', 'metro', 'tuner', 'pitch', 'db', 'piano', 'vthumb', 'gif'].map((s) => [s, AudioPack]),
  ...['img2pdf', 'pdf2img', 'pdfsign', 'pdfwm', 'pdfmeta', 'invoice', 'cv', 'mdtable', 'diffcsv', 'zip'].map((s) => [s, OfficePack]),
  ...['sci', 'matrix', 'stats', 'pct', 'graph', 'ohm', 'raid', 'bitrate', 'prime', 'roman'].map((s) => [s, MathPack]),
  ...['compound', 'loan', 'margin', 'rate', 'split', 'roi', 'salary', 'vat', 'discount', 'sub'].map((s) => [s, FinPack]),
  ...['meta', 'robots', 'utm', 'ua', 'mime', 'port', 'mac', 'dns', 'ipv6', 'curl2code'].map((s) => [s, NetPack]),
  ...['pomo', 'timer', 'todo', 'note', 'habit', 'wheel', 'dice', 'type', 'bmi', 'age'].map((s) => [s, LifePack]),
]);

export function App() {
  const [route, setRoute] = useState(() => parseRoute());

  useEffect(() => {
    startRouter(() => setRoute(parseRoute()));
  }, []);

  const { locale, slug } = route;
  const ui = getUI(locale);
  const tool = TOOLS.find((t) => t.slug === slug);
  const ToolComp = tool ? TOOL_COMPONENTS[tool.slug] : undefined;
  const PackToolComp = tool ? PACK_MAP[tool.slug] : undefined;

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
        {tool && (ToolComp || PackToolComp) && (() => {
          const meta = getToolMeta(tool, locale);
          return (
            <div className="container tool-page">
              <a className="back-link" href={routeUrl(locale, '')}>
                ← {ui.backHome}
              </a>
              <div className="tool-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span className="tool-icon" style={{ '--card-accent': tool.accent } as React.CSSProperties}>
                    <Icon name={tool.slug} size={26} />
                  </span>
                  <div>
                    <h1>{meta.name}</h1>
                    <p>{meta.shortDesc}</p>
                  </div>
                </div>
                <span className="privacy-pill">
                  <Icon name="shield" size={14} /> {ui.privacyNote}
                </span>
              </div>
              <div className="workspace">
                <Suspense fallback={<p className="status-msg">Loading...</p>}>
                  {ToolComp ? <ToolComp /> : PackToolComp ? <PackToolComp slug={tool.slug} /> : null}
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
      <CoffeeModal locale={locale} />
    </>
  );
}
