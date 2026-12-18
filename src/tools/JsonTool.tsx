import { useState } from 'react';

const SAMPLE = JSON.stringify(
  {
    app: 'MiniWebUtilities',
    localOnly: true,
    version: 1.0,
    tools: [
      { slug: 'mic', category: 'audio', free: true },
      { slug: 'json', category: 'dev', free: true },
      { slug: 'ffmpeg', category: 'audio', free: true },
    ],
  },
  null,
  2
);

function sortDeep(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortDeep);
  if (val && typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(val as Record<string, unknown>).sort()) {
      out[k] = sortDeep((val as Record<string, unknown>)[k]);
    }
    return out;
  }
  return val;
}

function toYaml(val: unknown, indent = 0): string {
  const sp = '  '.repeat(indent);
  if (val === null) return 'null';
  if (typeof val === 'boolean' || typeof val === 'number') return String(val);
  if (typeof val === 'string') return /[:#\n"']|^\s|\s$/.test(val) || val === '' ? JSON.stringify(val) : val;
  if (Array.isArray(val)) {
    if (!val.length) return '[]';
    return val
      .map((item) => (item && typeof item === 'object' ? `${sp}- ${toYaml(item, indent + 1).trimStart()}` : `${sp}- ${toYaml(item, indent + 1)}`))
      .join('\n');
  }
  const entries = Object.entries(val as Record<string, unknown>);
  if (!entries.length) return '{}';
  return entries
    .map(([k, v]) => (v && typeof v === 'object' && (!Array.isArray(v) || v.length > 0) ? `${sp}${k}:\n${toYaml(v, indent + 1)}` : `${sp}${k}: ${toYaml(v, indent + 1)}`))
    .join('\n');
}

function toXml(val: unknown, tag = 'root', indent = 0): string {
  const sp = '  '.repeat(indent);
  const escXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  if (val === null || val === undefined) return `${sp}<${tag}/>`;
  if (typeof val !== 'object') return `${sp}<${tag}>${escXml(String(val))}</${tag}>`;
  if (Array.isArray(val)) return val.map((item) => toXml(item, 'item', indent)).join('\n');
  const children = Object.entries(val as Record<string, unknown>)
    .map(([k, v]) => toXml(v, k.replace(/[^a-zA-Z0-9_-]/g, '_'), indent + 1))
    .join('\n');
  return `${sp}<${tag}>\n${children}\n${sp}</${tag}>`;
}

function toCsv(val: unknown): string {
  const arr = Array.isArray(val) ? val : [val];
  if (!arr.length || typeof arr[0] !== 'object' || arr[0] === null) {
    throw new Error('JSON must be an object or array of objects to convert to CSV.');
  }
  const keys = Array.from(new Set(arr.flatMap((r) => (r && typeof r === 'object' ? Object.keys(r as Record<string, unknown>) : []))));
  const cell = (v: unknown) => {
    const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [keys.map(cell).join(','), ...arr.map((r) => keys.map((k) => cell((r as Record<string, unknown>)[k])).join(','))].join('\n');
}

function diffJson(a: unknown, b: unknown, path = '$'): string[] {
  if (a === b) return [];
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object' || Array.isArray(a) !== Array.isArray(b)) {
    return [`~ ${path}: ${JSON.stringify(a)}  →  ${JSON.stringify(b)}`];
  }
  const out: string[] = [];
  if (Array.isArray(a) && Array.isArray(b)) {
    const max = Math.max(a.length, b.length);
    for (let i = 0; i < max; i++) {
      if (i >= a.length) out.push(`+ ${path}[${i}]: ${JSON.stringify(b[i])}`);
      else if (i >= b.length) out.push(`- ${path}[${i}]: ${JSON.stringify(a[i])}`);
      else out.push(...diffJson(a[i], b[i], `${path}[${i}]`));
    }
    return out;
  }
  const oa = a as Record<string, unknown>;
  const ob = b as Record<string, unknown>;
  for (const k of new Set([...Object.keys(oa), ...Object.keys(ob)])) {
    const p = `${path}.${k}`;
    if (!(k in oa)) out.push(`+ ${p}: ${JSON.stringify(ob[k])}`);
    else if (!(k in ob)) out.push(`- ${p}: ${JSON.stringify(oa[k])}`);
    else out.push(...diffJson(oa[k], ob[k], p));
  }
  return out;
}

export default function JsonTool() {
  const [input, setInput] = useState(SAMPLE);
  const [output, setOutput] = useState(SAMPLE);
  const [outLabel, setOutLabel] = useState('Formatted JSON');
  const [diffMode, setDiffMode] = useState(false);
  const [status, setStatus] = useState<{ text: string; err?: boolean }>({ text: 'Valid JSON · Ready' });

  const run = (fn: (v: unknown) => string, label: string) => {
    try {
      const res = fn(JSON.parse(input));
      setOutput(res);
      setOutLabel(label);
      setDiffMode(false);
      setStatus({ text: `Valid JSON · ${label} (${res.length.toLocaleString()} chars)` });
    } catch (e) {
      setStatus({ text: `JSON Error: ${(e as Error).message}`, err: true });
    }
  };

  const handleDiff = () => {
    if (!diffMode) {
      setDiffMode(true);
      setOutLabel('JSON B (edit here, then click Compare A vs B)');
      if (!output.trim()) setOutput(input);
      setStatus({ text: 'Diff Mode: edit JSON B on the right, then click "Compare A vs B".' });
      return;
    }
    try {
      const lines = diffJson(JSON.parse(input), JSON.parse(output));
      setDiffMode(false);
      setOutLabel('Diff Result');
      setOutput(lines.length ? lines.join('\n') : 'No differences — both JSON documents are identical.');
      setStatus({ text: `Diff complete: ${lines.length} change(s) found.` });
    } catch (e) {
      setStatus({ text: `Diff parse error: ${(e as Error).message}`, err: true });
    }
  };

  return (
    <>
      <div className="toolbar">
        <button type="button" className="btn btn-primary" onClick={() => run((v) => JSON.stringify(v, null, 2), 'Formatted JSON')}>Format (2sp)</button>
        <button type="button" className="btn" onClick={() => run((v) => JSON.stringify(v), 'Minified JSON')}>Minify</button>
        <button type="button" className="btn" onClick={() => run((v) => JSON.stringify(sortDeep(v), null, 2), 'Sorted JSON')}>Sort Keys</button>
        <button type="button" className="btn" onClick={() => run((v) => toYaml(v), 'YAML Output')}>→ YAML</button>
        <button type="button" className="btn" onClick={() => run((v) => toCsv(v), 'CSV Output')}>→ CSV</button>
        <button type="button" className="btn" onClick={() => run((v) => `<?xml version="1.0" encoding="UTF-8"?>\n${toXml(v)}`, 'XML Output')}>→ XML</button>
        <button type="button" className={`btn ${diffMode ? 'active' : ''}`} onClick={handleDiff}>
          {diffMode ? 'Compare A vs B' : 'Diff Mode'}
        </button>
        <button type="button" className="btn" onClick={() => { setInput(SAMPLE); setOutput(SAMPLE); setStatus({ text: 'Sample loaded.' }); }}>Sample</button>
        <button type="button" className="btn" onClick={async () => { await navigator.clipboard.writeText(output); setStatus({ text: 'Copied output to clipboard!' }); }}>Copy Output</button>
      </div>

      <div className="split-2">
        <div className="field">
          <label htmlFor="j-in">Input JSON</label>
          <textarea id="j-in" className="code-area" spellCheck={false} value={input} onChange={(e) => setInput(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="j-out">{outLabel}</label>
          <textarea id="j-out" className="code-area" spellCheck={false} value={output} onChange={(e) => setOutput(e.target.value)} />
        </div>
      </div>
      <p className={`status-msg ${status.err ? 'status-err' : 'status-ok'}`}>{status.text}</p>
    </>
  );
}
