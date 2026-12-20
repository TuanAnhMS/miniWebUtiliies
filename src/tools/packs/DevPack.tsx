import { useMemo, useState } from 'react';

const HTTP_CODES: [number, string, string][] = [
  [200, 'OK', 'Request succeeded'],
  [201, 'Created', 'New resource created'],
  [204, 'No Content', 'Success with empty body'],
  [301, 'Moved Permanently', 'Permanent URL redirect'],
  [302, 'Found', 'Temporary redirect'],
  [304, 'Not Modified', 'Cached version is still valid'],
  [400, 'Bad Request', 'Malformed syntax or invalid parameters'],
  [401, 'Unauthorized', 'Authentication required'],
  [403, 'Forbidden', 'Authenticated but lacking permission'],
  [404, 'Not Found', 'Resource does not exist'],
  [409, 'Conflict', 'State conflict (e.g. duplicate key)'],
  [422, 'Unprocessable Entity', 'Validation failed'],
  [429, 'Too Many Requests', 'Rate limit exceeded'],
  [500, 'Internal Server Error', 'Unhandled server error'],
  [502, 'Bad Gateway', 'Invalid upstream response'],
  [503, 'Service Unavailable', 'Server overloaded or down'],
  [504, 'Gateway Timeout', 'Upstream timed out'],
];

function JsonToTypes() {
  const [raw, setRaw] = useState('{\n  "id": 42,\n  "name": "TADashboard",\n  "active": true,\n  "tags": ["linux", "rust"]\n}');
  const [lang, setLang] = useState<'ts' | 'go' | 'rust' | 'py'>('ts');

  const out = useMemo(() => {
    try {
      const obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return '// Paste a JSON object';
      const entries = Object.entries(obj as Record<string, unknown>);
      const cap = (s: string) => s.replace(/(^|_)([a-z])/g, (_, __, c) => c.toUpperCase());
      if (lang === 'ts') {
        const t = (v: unknown): string => (Array.isArray(v) ? `${v.length ? t(v[0]) : 'unknown'}[]` : v === null ? 'null' : typeof v);
        return `export interface Root {\n${entries.map(([k, v]) => `  ${k}: ${t(v)};`).join('\n')}\n}`;
      }
      if (lang === 'go') {
        const t = (v: unknown): string => (Array.isArray(v) ? `[]${v.length ? t(v[0]) : 'any'}` : typeof v === 'number' ? (Number.isInteger(v) ? 'int' : 'float64') : typeof v === 'boolean' ? 'bool' : typeof v === 'string' ? 'string' : 'any');
        return `type Root struct {\n${entries.map(([k, v]) => `    ${cap(k)} ${t(v)} \`json:"${k}"\``).join('\n')}\n}`;
      }
      if (lang === 'rust') {
        const t = (v: unknown): string => (Array.isArray(v) ? `Vec<${v.length ? t(v[0]) : 'serde_json::Value'}>` : typeof v === 'number' ? (Number.isInteger(v) ? 'i64' : 'f64') : typeof v === 'boolean' ? 'bool' : typeof v === 'string' ? 'String' : 'serde_json::Value');
        return `#[derive(Debug, serde::Serialize, serde::Deserialize)]\npub struct Root {\n${entries.map(([k, v]) => `    pub ${k}: ${t(v)},`).join('\n')}\n}`;
      }
      const t = (v: unknown): string => (Array.isArray(v) ? `list[${v.length ? t(v[0]) : 'Any'}]` : typeof v === 'number' ? (Number.isInteger(v) ? 'int' : 'float') : typeof v === 'boolean' ? 'bool' : typeof v === 'string' ? 'str' : 'Any');
      return `from dataclasses import dataclass\n\n@dataclass\nclass Root:\n${entries.map(([k, v]) => `    ${k}: ${t(v)}`).join('\n')}`;
    } catch (e) {
      return `JSON error: ${(e as Error).message}`;
    }
  }, [raw, lang]);

  return (
    <>
      <div className="toolbar">
        {(['ts', 'go', 'rust', 'py'] as const).map((l) => (
          <button key={l} type="button" className={`btn ${lang === l ? 'active' : ''}`} onClick={() => setLang(l)}>
            {l === 'ts' ? 'TypeScript' : l === 'go' ? 'Go Struct' : l === 'rust' ? 'Rust Struct' : 'Python Dataclass'}
          </button>
        ))}
        <button type="button" className="btn btn-primary" onClick={() => void navigator.clipboard.writeText(out)}>Copy Code</button>
      </div>
      <div className="split-2">
        <div className="field"><label>Input JSON</label><textarea className="code-area" value={raw} onChange={(e) => setRaw(e.target.value)} /></div>
        <div className="field"><label>Generated Types</label><textarea className="code-area" readOnly value={out} /></div>
      </div>
    </>
  );
}

function YamlTool() {
  const [raw, setRaw] = useState('name: miniWebUtilities\nport: 4175\nlocal: true\ntags:\n  - fast\n  - free');
  const json = useMemo(() => {
    try {
      if (raw.trim().startsWith('{')) return JSON.stringify(JSON.parse(raw), null, 2);
      const out: Record<string, unknown> = {};
      let curKey = '';
      for (const line of raw.split(/\r?\n/)) {
        if (!line.trim() || line.trim().startsWith('#')) continue;
        const arrM = line.match(/^\s*-\s+(.+)$/);
        if (arrM && curKey) {
          if (!Array.isArray(out[curKey])) out[curKey] = [];
          (out[curKey] as unknown[]).push(arrM[1].trim());
          continue;
        }
        const kv = line.match(/^([^:]+):\s*(.*)$/);
        if (kv) {
          curKey = kv[1].trim();
          const v = kv[2].trim();
          out[curKey] = v === '' ? [] : v === 'true' ? true : v === 'false' ? false : !Number.isNaN(Number(v)) ? Number(v) : v.replace(/^['"]|['"]$/g, '');
        }
      }
      return JSON.stringify(out, null, 2);
    } catch (e) {
      return `Parse error: ${(e as Error).message}`;
    }
  }, [raw]);

  return (
    <div className="split-2">
      <div className="field"><label>YAML Input</label><textarea className="code-area" value={raw} onChange={(e) => setRaw(e.target.value)} /></div>
      <div className="field"><label>Parsed JSON</label><textarea className="code-area" readOnly value={json} /></div>
    </div>
  );
}

function XmlTool() {
  const [raw, setRaw] = useState('<app><name>MiniWebUtilities</name><tools><item>mic</item><item>json</item></tools></app>');
  const formatted = useMemo(() => {
    let pad = 0;
    return raw
      .replace(/>\s*</g, '><')
      .replace(/(<[^>]+>)/g, '\n$1')
      .split('\n')
      .filter(Boolean)
      .map((node) => {
        if (/^<\//.test(node)) pad = Math.max(0, pad - 1);
        const line = '  '.repeat(pad) + node;
        if (/^<[^!?/][^>]*[^/]?>$/.test(node) && !/^<.*<\/.*>$/.test(node)) pad++;
        return line;
      })
      .join('\n');
  }, [raw]);

  return (
    <>
      <div className="toolbar">
        <button type="button" className="btn btn-primary" onClick={() => void navigator.clipboard.writeText(formatted)}>Copy Formatted XML</button>
        <button type="button" className="btn" onClick={() => setRaw(raw.replace(/>\s+</g, '><').trim())}>Minify</button>
      </div>
      <div className="split-2">
        <div className="field"><label>XML Input</label><textarea className="code-area" value={raw} onChange={(e) => setRaw(e.target.value)} /></div>
        <div className="field"><label>Formatted XML</label><textarea className="code-area" readOnly value={formatted} /></div>
      </div>
    </>
  );
}

function HtmlMinify() {
  const [code, setCode] = useState('<div class="card">\n  <h1>Hello World</h1>\n  <p>Clean &amp; fast.</p>\n</div>');
  const [mode, setMode] = useState<'min' | 'pretty'>('min');
  const out = useMemo(() => (mode === 'min' ? code.replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim() : code.replace(/>\s*</g, '>\n<')), [code, mode]);
  return (
    <>
      <div className="toolbar">
        <button type="button" className={`btn ${mode === 'min' ? 'active' : ''}`} onClick={() => setMode('min')}>Minify</button>
        <button type="button" className={`btn ${mode === 'pretty' ? 'active' : ''}`} onClick={() => setMode('pretty')}>Beautify</button>
        <button type="button" className="btn btn-primary" onClick={() => void navigator.clipboard.writeText(out)}>Copy</button>
      </div>
      <div className="split-2">
        <div className="field"><label>HTML / CSS / JS</label><textarea className="code-area" value={code} onChange={(e) => setCode(e.target.value)} /></div>
        <div className="field"><label>Output ({out.length} chars)</label><textarea className="code-area" readOnly value={out} /></div>
      </div>
    </>
  );
}

function EnvTool() {
  const [raw, setRaw] = useState('PORT=8080\nDATABASE_URL=postgres://user:secret123@localhost/db\nJWT_SECRET=super_secret_token_value\nNODE_ENV=production');
  const masked = useMemo(
    () =>
      raw
        .split(/\r?\n/)
        .map((l) => {
          const i = l.indexOf('=');
          if (i <= 0 || l.trim().startsWith('#')) return l;
          const k = l.slice(0, i);
          const v = l.slice(i + 1);
          return /(SECRET|KEY|TOKEN|PASS|URL)/i.test(k) ? `${k}=<REDACTED_${v.length}_CHARS>` : l;
        })
        .join('\n'),
    [raw]
  );
  return (
    <>
      <div className="toolbar"><button type="button" className="btn btn-primary" onClick={() => void navigator.clipboard.writeText(masked)}>Copy Safe .env.example</button></div>
      <div className="split-2">
        <div className="field"><label>Input .env</label><textarea className="code-area" value={raw} onChange={(e) => setRaw(e.target.value)} /></div>
        <div className="field"><label>Redacted .env.example</label><textarea className="code-area" readOnly value={masked} /></div>
      </div>
    </>
  );
}

function ChmodTool() {
  const [bits, setBits] = useState([true, true, true, true, false, true, true, false, true]); // 755
  const toggle = (i: number) => setBits((b) => b.map((v, idx) => (idx === i ? !v : v)));
  const oct = [0, 3, 6].map((o) => (bits[o] ? 4 : 0) + (bits[o + 1] ? 2 : 0) + (bits[o + 2] ? 1 : 0)).join('');
  const sym = bits.map((v, i) => (v ? ['r', 'w', 'x'][i % 3] : '-')).join('');
  return (
    <>
      <div className="stat-row">
        <div className="stat-card"><div className="stat-label">Octal</div><div className="stat-val">{oct}</div></div>
        <div className="stat-card"><div className="stat-label">Symbolic</div><div className="stat-val">{sym}</div></div>
        <div className="stat-card"><div className="stat-label">Command</div><div className="stat-val" style={{ fontSize: 16 }}>chmod {oct} file</div></div>
      </div>
      <div className="field-grid">
        {['Owner', 'Group', 'Public'].map((grp, g) => (
          <div key={grp} className="stat-card">
            <div className="stat-label" style={{ marginBottom: 8 }}>{grp}</div>
            {['Read (4)', 'Write (2)', 'Execute (1)'].map((lbl, j) => (
              <label key={lbl} style={{ display: 'flex', gap: 8, marginBottom: 6, cursor: 'pointer' }}>
                <input type="checkbox" checked={bits[g * 3 + j]} onChange={() => toggle(g * 3 + j)} /> {lbl}
              </label>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

function BaseTool() {
  const [dec, setDec] = useState('255');
  const n = useMemo(() => {
    try { return BigInt(dec.trim() || '0'); } catch { return null; }
  }, [dec]);
  return (
    <>
      <div className="field" style={{ marginBottom: 14 }}>
        <label>Decimal Integer (supports BigInt, or prefix 0x / 0b)</label>
        <input value={dec} onChange={(e) => setDec(e.target.value)} style={{ fontFamily: 'var(--font-mono)', fontSize: 18 }} />
      </div>
      {n !== null ? (
        <div className="stat-row">
          <div className="stat-card"><div className="stat-label">Binary (Base 2)</div><div className="stat-val" style={{ fontSize: 16 }}>{n.toString(2)}</div></div>
          <div className="stat-card"><div className="stat-label">Octal (Base 8)</div><div className="stat-val" style={{ fontSize: 16 }}>{n.toString(8)}</div></div>
          <div className="stat-card"><div className="stat-label">Decimal (Base 10)</div><div className="stat-val" style={{ fontSize: 16 }}>{n.toString(10)}</div></div>
          <div className="stat-card"><div className="stat-label">Hex (Base 16)</div><div className="stat-val" style={{ fontSize: 16 }}>0x{n.toString(16).toUpperCase()}</div></div>
        </div>
      ) : <p className="status-msg status-err">Invalid integer</p>}
    </>
  );
}

function AsciiTool() {
  const [text, setText] = useState('Hello!');
  const rows = Array.from(text).slice(0, 64).map((ch) => {
    const c = ch.codePointAt(0) ?? 0;
    return { ch, dec: c, hex: `0x${c.toString(16).toUpperCase().padStart(2, '0')}`, bin: c.toString(2).padStart(8, '0') };
  });
  return (
    <>
      <div className="field" style={{ marginBottom: 14 }}><label>Text to Inspect</label><input value={text} onChange={(e) => setText(e.target.value)} /></div>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Char</th><th>Decimal</th><th>Hex</th><th>Binary</th></tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i}><td><strong>{r.ch}</strong></td><td>{r.dec}</td><td><code>{r.hex}</code></td><td><code>{r.bin}</code></td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}

function HttpRef() {
  const [q, setQ] = useState('');
  const list = HTTP_CODES.filter(([c, t, d]) => `${c} ${t} ${d}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="field" style={{ marginBottom: 14 }}><label>Search HTTP Status</label><input placeholder="e.g. 404, auth, redirect, timeout..." value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Code</th><th>Name</th><th>Meaning</th></tr></thead>
          <tbody>{list.map(([c, t, d]) => <tr key={c}><td><strong>{c}</strong></td><td>{t}</td><td>{d}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}

function GitIgnoreTool() {
  const TEMPLATES: Record<string, string> = {
    Node: 'node_modules/\ndist/\n.env\n*.log',
    Python: '__pycache__/\n*.py[cod]\n.venv/\n.pytest_cache/',
    Rust: 'target/\n**/*.rs.bk',
    Go: 'bin/\n*.exe\n*.test',
    macOS: '.DS_Store\n.AppleDouble',
    VSCode: '.vscode/*\n!.vscode/extensions.json',
  };
  const [sel, setSel] = useState<string[]>(['Node', 'macOS']);
  const toggle = (k: string) => setSel((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]));
  const out = sel.map((k) => `# ${k}\n${TEMPLATES[k]}`).join('\n\n');
  return (
    <>
      <div className="toolbar">
        {Object.keys(TEMPLATES).map((k) => <button key={k} type="button" className={`btn ${sel.includes(k) ? 'active' : ''}`} onClick={() => toggle(k)}>{k}</button>)}
        <button type="button" className="btn btn-primary" onClick={() => void navigator.clipboard.writeText(out)}>Copy .gitignore</button>
      </div>
      <pre className="cmd-box">{out || '# Select stacks above'}</pre>
    </>
  );
}

export default function DevPack({ slug }: { slug: string }) {
  switch (slug) {
    case 'ts': return <JsonToTypes />;
    case 'yaml': return <YamlTool />;
    case 'xml': return <XmlTool />;
    case 'html': return <HtmlMinify />;
    case 'env': return <EnvTool />;
    case 'chmod': return <ChmodTool />;
    case 'base': return <BaseTool />;
    case 'ascii': return <AsciiTool />;
    case 'http': return <HttpRef />;
    case 'git': return <GitIgnoreTool />;
    default: return null;
  }
}
