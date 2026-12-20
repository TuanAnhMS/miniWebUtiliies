import { useMemo, useState } from 'react';

function MetaTool() {
  const [title, setTitle] = useState('MiniWebUtilities — 131 Free Browser Tools');
  const [desc, setDesc] = useState('Fast, bright, privacy-first browser utilities that run 100% locally on your device.');
  const [url, setUrl] = useState('https://tuananhms.github.io/miniWebUtiliies/');
  const [img, setImg] = useState('https://tuananhms.github.io/miniWebUtiliies/og.png');
  const html = `<title>${title}</title>\n<meta name="description" content="${desc}" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${desc}" />\n<meta property="og:url" content="${url}" />\n<meta property="og:image" content="${img}" />\n<meta name="twitter:card" content="summary_large_image" />`;

  return (
    <div className="split">
      <div className="stat-card">
        <input className="input" style={{ width: '100%', marginBottom: 8 }} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Page Title" />
        <textarea className="code-area" style={{ minHeight: 80, marginBottom: 8 }} value={desc} onChange={(e) => setDesc(e.target.value)} />
        <input className="input" style={{ width: '100%', marginBottom: 8 }} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Canonical URL" />
        <input className="input" style={{ width: '100%', marginBottom: 8 }} value={img} onChange={(e) => setImg(e.target.value)} placeholder="OG Image URL" />
        <button className="btn btn-primary btn-sm" onClick={() => navigator.clipboard?.writeText(html)}>Copy Meta Tags</button>
      </div>
      <div>
        <div className="stat-card" style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 12, color: '#0284c7' }}>{url}</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#1d4ed8', margin: '4px 0' }}>{title}</div>
          <div style={{ fontSize: 13, opacity: 0.8 }}>{desc}</div>
        </div>
        <pre className="stat-card" style={{ fontSize: 12, overflowX: 'auto' }}>{html}</pre>
      </div>
    </div>
  );
}

function RobotsTool() {
  const [site, setSite] = useState('https://example.com');
  const [disallow, setDisallow] = useState('/admin/\n/private/');
  const [paths, setPaths] = useState('/\n/about/\n/pricing/');
  const robots = `User-agent: *\n${disallow.split('\n').filter(Boolean).map((p) => `Disallow: ${p.trim()}`).join('\n')}\n\nSitemap: ${site.replace(/\/$/, '')}/sitemap.xml`;
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.split('\n').filter(Boolean).map((p) => `  <url><loc>${site.replace(/\/$/, '')}${p.trim()}</loc></url>`).join('\n')}\n</urlset>`;

  return (
    <>
      <div className="toolbar">
        <input className="input" style={{ flex: 1 }} value={site} onChange={(e) => setSite(e.target.value)} placeholder="Base Site URL" />
        <button className="btn btn-primary btn-sm" onClick={() => navigator.clipboard?.writeText(robots)}>Copy robots.txt</button>
        <button className="btn btn-sm" onClick={() => navigator.clipboard?.writeText(sitemap)}>Copy sitemap.xml</button>
      </div>
      <div className="split" style={{ marginTop: 10 }}>
        <div><label className="stat-label">Disallow Paths (1 per line)</label><textarea className="code-area" style={{ minHeight: 110 }} value={disallow} onChange={(e) => setDisallow(e.target.value)} /></div>
        <div><label className="stat-label">Sitemap URLs (1 per line)</label><textarea className="code-area" style={{ minHeight: 110 }} value={paths} onChange={(e) => setPaths(e.target.value)} /></div>
      </div>
      <pre className="stat-card" style={{ marginTop: 10, fontSize: 12 }}>{robots}</pre>
    </>
  );
}

function UtmTool() {
  const [base, setBase] = useState('https://example.com/launch');
  const [source, setSource] = useState('newsletter');
  const [medium, setMedium] = useState('email');
  const [campaign, setCampaign] = useState('spring_2026');
  const [content, setContent] = useState('cta_button');

  const built = useMemo(() => {
    try {
      const u = new URL(base);
      if (source) u.searchParams.set('utm_source', source);
      if (medium) u.searchParams.set('utm_medium', medium);
      if (campaign) u.searchParams.set('utm_campaign', campaign);
      if (content) u.searchParams.set('utm_content', content);
      return u.toString();
    } catch { return 'Enter a valid https:// URL'; }
  }, [base, source, medium, campaign, content]);

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
        <input className="input" value={base} onChange={(e) => setBase(e.target.value)} placeholder="Base URL" />
        <input className="input" value={source} onChange={(e) => setSource(e.target.value)} placeholder="utm_source" />
        <input className="input" value={medium} onChange={(e) => setMedium(e.target.value)} placeholder="utm_medium" />
        <input className="input" value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="utm_campaign" />
        <input className="input" value={content} onChange={(e) => setContent(e.target.value)} placeholder="utm_content" />
      </div>
      <div className="stat-card" style={{ marginTop: 12 }}>
        <div style={{ wordBreak: 'break-all', fontFamily: 'monospace', fontSize: 13 }}>{built}</div>
        <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }} onClick={() => navigator.clipboard?.writeText(built)}>Copy Campaign URL</button>
      </div>
    </>
  );
}

function UaTool() {
  const [ua, setUa] = useState(() => (typeof navigator !== 'undefined' ? navigator.userAgent : ''));
  const browser = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome / Chromium' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Other';
  const os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Unknown';
  const mobile = /Mobile|Android|iPhone/.test(ua);
  return (
    <>
      <textarea className="code-area" style={{ minHeight: 80 }} value={ua} onChange={(e) => setUa(e.target.value)} />
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Browser</div><div className="stat-val">{browser}</div></div>
        <div className="stat-card"><div className="stat-label">Operating System</div><div className="stat-val">{os}</div></div>
        <div className="stat-card"><div className="stat-label">Form Factor</div><div className="stat-val">{mobile ? 'Mobile' : 'Desktop'}</div></div>
        <div className="stat-card"><div className="stat-label">Viewport</div><div className="stat-val">{typeof window !== 'undefined' ? `${window.innerWidth}×${window.innerHeight}` : '—'}</div></div>
      </div>
    </>
  );
}

const MIMES: [string, string][] = [
  ['.html', 'text/html'], ['.css', 'text/css'], ['.js', 'text/javascript'], ['.json', 'application/json'],
  ['.xml', 'application/xml'], ['.pdf', 'application/pdf'], ['.zip', 'application/zip'], ['.gz', 'application/gzip'],
  ['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.webp', 'image/webp'], ['.svg', 'image/svg+xml'],
  ['.ico', 'image/x-icon'], ['.mp3', 'audio/mpeg'], ['.wav', 'audio/wav'], ['.ogg', 'audio/ogg'],
  ['.mp4', 'video/mp4'], ['.webm', 'video/webm'], ['.wasm', 'application/wasm'], ['.csv', 'text/csv'],
  ['.txt', 'text/plain'], ['.md', 'text/markdown'], ['.woff2', 'font/woff2'], ['.ttf', 'font/ttf'],
];
function MimeTool() {
  const [q, setQ] = useState('');
  const list = MIMES.filter(([ext, m]) => ext.includes(q.toLowerCase()) || m.includes(q.toLowerCase()));
  return (
    <>
      <input className="input" style={{ width: '100%' }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search extension or MIME type (e.g. .webp, wasm, json)..." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8, marginTop: 12 }}>
        {list.map(([ext, m]) => (
          <div key={ext} className="stat-card" onClick={() => navigator.clipboard?.writeText(m)} style={{ cursor: 'pointer' }}>
            <strong>{ext}</strong> <span style={{ fontFamily: 'monospace', fontSize: 12, opacity: 0.8 }}>{m}</span>
          </div>
        ))}
      </div>
    </>
  );
}

const PORTS: [number, string, string][] = [
  [21, 'TCP', 'FTP'], [22, 'TCP', 'SSH / SFTP'], [25, 'TCP', 'SMTP'], [53, 'TCP/UDP', 'DNS'],
  [80, 'TCP', 'HTTP'], [123, 'UDP', 'NTP'], [143, 'TCP', 'IMAP'], [443, 'TCP/UDP', 'HTTPS / QUIC'],
  [587, 'TCP', 'SMTP Submission'], [1883, 'TCP', 'MQTT'], [3000, 'TCP', 'Dev Server'], [3306, 'TCP', 'MySQL'],
  [5060, 'TCP/UDP', 'SIP'], [5432, 'TCP', 'PostgreSQL'], [6379, 'TCP', 'Redis'], [8080, 'TCP', 'HTTP Alt / Proxy'],
  [9090, 'TCP', 'Prometheus'], [27017, 'TCP', 'MongoDB'],
];
function PortTool() {
  const [q, setQ] = useState('');
  const list = PORTS.filter(([p, pr, d]) => String(p).includes(q) || pr.toLowerCase().includes(q.toLowerCase()) || d.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <input className="input" style={{ width: '100%' }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter port or service (e.g. 443, postgres, sip)..." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 8, marginTop: 12 }}>
        {list.map(([p, pr, d]) => (
          <div key={p} className="stat-card"><strong>:{p}</strong> <span className="slug-pill">{pr}</span> <div style={{ marginTop: 4 }}>{d}</div></div>
        ))}
      </div>
    </>
  );
}

function MacTool() {
  const [mac, setMac] = useState('A4:83:E7:2B:9C:01');
  const hex = mac.replace(/[^0-9a-fA-F]/g, '').toUpperCase().slice(0, 12);
  const pairs = hex.match(/.{1,2}/g) ?? [];
  const gen = () => {
    const b = crypto.getRandomValues(new Uint8Array(6));
    b[0] = (b[0] & 0xfe) | 0x02; // locally administered unicast
    setMac(Array.from(b, (x) => x.toString(16).padStart(2, '0').toUpperCase()).join(':'));
  };
  return (
    <>
      <div className="toolbar">
        <input className="input" style={{ flex: 1, fontFamily: 'monospace' }} value={mac} onChange={(e) => setMac(e.target.value)} />
        <button className="btn btn-primary" onClick={gen}>Generate Random MAC</button>
      </div>
      {pairs.length === 6 && (
        <div className="stat-row" style={{ marginTop: 12 }}>
          <div className="stat-card"><div className="stat-label">Colon (Linux/macOS)</div><div className="stat-val" style={{ fontSize: 16 }}>{pairs.join(':')}</div></div>
          <div className="stat-card"><div className="stat-label">Hyphen (Windows)</div><div className="stat-val" style={{ fontSize: 16 }}>{pairs.join('-')}</div></div>
          <div className="stat-card"><div className="stat-label">Cisco Dot</div><div className="stat-val" style={{ fontSize: 16 }}>{`${pairs[0]}${pairs[1]}.${pairs[2]}${pairs[3]}.${pairs[4]}${pairs[5]}`.toLowerCase()}</div></div>
        </div>
      )}
    </>
  );
}

function DnsTool() {
  const [domain, setDomain] = useState('github.com');
  const [type, setType] = useState('A');
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);

  const query = async () => {
    setBusy(true);
    try {
      const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=${type}`, { headers: { Accept: 'application/dns-json' } });
      const j = await r.json();
      setOut(JSON.stringify(j.Answer ?? j, null, 2));
    } catch (e) { setOut(`Lookup error: ${String(e)}`); }
    finally { setBusy(false); }
  };

  return (
    <>
      <div className="toolbar">
        <input className="input" style={{ flex: 1 }} value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="Domain (e.g. github.com)" />
        <select className="select" value={type} onChange={(e) => setType(e.target.value)}>
          {['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS'].map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <button className="btn btn-primary" onClick={query} disabled={busy}>{busy ? 'Querying...' : 'Lookup via DoH'}</button>
      </div>
      {out && <pre className="stat-card" style={{ marginTop: 12, fontSize: 12, overflowX: 'auto' }}>{out}</pre>}
    </>
  );
}

function Ipv6Tool() {
  const [ip, setIp] = useState('2001:0db8:0000:0000:0000:ff00:0042:8329');
  const res = useMemo(() => {
    try {
      const parts = ip.trim().toLowerCase().split('::');
      if (parts.length > 2) return null;
      const left = parts[0] ? parts[0].split(':') : [];
      const right = parts[1] ? parts[1].split(':') : [];
      const missing = parts.length === 2 ? 8 - (left.length + right.length) : 0;
      if (missing < 0) return null;
      const full = [...left, ...Array(missing).fill('0'), ...right].map((g) => g.padStart(4, '0'));
      if (full.length !== 8 || full.some((g) => !/^[0-9a-f]{4}$/.test(g))) return null;
      const expanded = full.join(':');
      const shortGroups = full.map((g) => g.replace(/^0+/, '') || '0');
      const compressed = shortGroups.join(':').replace(/(^|:)(0:)+/, '::').replace(':::', '::');
      return { expanded, compressed, prefix64: `${full.slice(0, 4).join(':')}::/64` };
    } catch { return null; }
  }, [ip]);

  return (
    <>
      <input className="input" style={{ width: '100%', fontFamily: 'monospace' }} value={ip} onChange={(e) => setIp(e.target.value)} />
      {res ? (
        <div className="stat-row" style={{ marginTop: 12 }}>
          <div className="stat-card"><div className="stat-label">Expanded (Full)</div><div style={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>{res.expanded}</div></div>
          <div className="stat-card"><div className="stat-label">Compressed</div><div style={{ fontFamily: 'monospace' }}>{res.compressed}</div></div>
          <div className="stat-card"><div className="stat-label">/64 Subnet Prefix</div><div style={{ fontFamily: 'monospace' }}>{res.prefix64}</div></div>
        </div>
      ) : <p className="status-msg">Enter a valid IPv6 address.</p>}
    </>
  );
}

function Curl2CodeTool() {
  const [curl, setCurl] = useState(`curl -X POST https://api.example.com/v1/items -H "Content-Type: application/json" -H "Authorization: Bearer TOKEN" -d '{"name":"coffee"}'`);
  const parsed = useMemo(() => {
    const url = curl.match(/https?:\/\/[^\s'"]+/)?.[0] ?? 'https://api.example.com';
    const method = curl.match(/-X\s+(\w+)/i)?.[1]?.toUpperCase() ?? (curl.includes('-d ') ? 'POST' : 'GET');
    const headers = Array.from(curl.matchAll(/-H\s+['"]([^'"]+)['"]/g)).map((m) => m[1].split(/:\s*/));
    const data = curl.match(/(?:-d|--data(?:-raw)?)\s+['"]([^'"]+)['"]/)?.[1] ?? '';
    const hdrObj = Object.fromEntries(headers);
    const js = `const res = await fetch(${JSON.stringify(url)}, {\n  method: ${JSON.stringify(method)},\n  headers: ${JSON.stringify(hdrObj, null, 2)}${data ? `,\n  body: ${JSON.stringify(data)}` : ''}\n});\nconsole.log(await res.json());`;
    const py = `import requests\nres = requests.${method.toLowerCase()}(${JSON.stringify(url)}, headers=${JSON.stringify(hdrObj)}${data ? `, data=${JSON.stringify(data)}` : ''})\nprint(res.text)`;
    return { js, py };
  }, [curl]);

  return (
    <>
      <textarea className="code-area" style={{ minHeight: 90 }} value={curl} onChange={(e) => setCurl(e.target.value)} />
      <div className="split" style={{ marginTop: 12 }}>
        <div className="stat-card">
          <div className="toolbar" style={{ justifyContent: 'space-between' }}><span className="stat-label">JavaScript fetch()</span><button className="btn btn-sm" onClick={() => navigator.clipboard?.writeText(parsed.js)}>Copy</button></div>
          <pre style={{ fontSize: 12, overflowX: 'auto' }}>{parsed.js}</pre>
        </div>
        <div className="stat-card">
          <div className="toolbar" style={{ justifyContent: 'space-between' }}><span className="stat-label">Python requests</span><button className="btn btn-sm" onClick={() => navigator.clipboard?.writeText(parsed.py)}>Copy</button></div>
          <pre style={{ fontSize: 12, overflowX: 'auto' }}>{parsed.py}</pre>
        </div>
      </div>
    </>
  );
}

export default function NetPack({ slug }: { slug: string }) {
  switch (slug) {
    case 'meta': return <MetaTool />;
    case 'robots': return <RobotsTool />;
    case 'utm': return <UtmTool />;
    case 'ua': return <UaTool />;
    case 'mime': return <MimeTool />;
    case 'port': return <PortTool />;
    case 'mac': return <MacTool />;
    case 'dns': return <DnsTool />;
    case 'ipv6': return <Ipv6Tool />;
    case 'curl2code': return <Curl2CodeTool />;
    default: return <p className="status-msg">Tool not found.</p>;
  }
}
