// JSON Toolbox — Format, Validate, Minify, Sort Keys, Diff, and Convert to YAML / CSV / XML.
import type { CleanupFn } from './mic';

const SAMPLE_JSON = JSON.stringify(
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
    if (val.length === 0) return '[]';
    return val
      .map((item) => {
        if (item && typeof item === 'object') {
          const inner = toYaml(item, indent + 1);
          return `${sp}- ${inner.trimStart()}`;
        }
        return `${sp}- ${toYaml(item, indent + 1)}`;
      })
      .join('\n');
  }
  const entries = Object.entries(val as Record<string, unknown>);
  if (entries.length === 0) return '{}';
  return entries
    .map(([k, v]) => {
      if (v && typeof v === 'object' && (!Array.isArray(v) || v.length > 0)) {
        return `${sp}${k}:\n${toYaml(v, indent + 1)}`;
      }
      return `${sp}${k}: ${toYaml(v, indent + 1)}`;
    })
    .join('\n');
}

function toXml(val: unknown, tag = 'root', indent = 0): string {
  const sp = '  '.repeat(indent);
  const escXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  if (val === null || val === undefined) return `${sp}<${tag}/>`;
  if (typeof val !== 'object') return `${sp}<${tag}>${escXml(String(val))}</${tag}>`;
  if (Array.isArray(val)) {
    return val.map((item) => toXml(item, 'item', indent)).join('\n');
  }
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
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') {
    return [`~ ${path}: ${JSON.stringify(a)}  →  ${JSON.stringify(b)}`];
  }
  if (Array.isArray(a) !== Array.isArray(b)) {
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
  const objA = a as Record<string, unknown>;
  const objB = b as Record<string, unknown>;
  const keys = new Set([...Object.keys(objA), ...Object.keys(objB)]);
  for (const k of keys) {
    const p = `${path}.${k}`;
    if (!(k in objA)) out.push(`+ ${p}: ${JSON.stringify(objB[k])}`);
    else if (!(k in objB)) out.push(`- ${p}: ${JSON.stringify(objA[k])}`);
    else out.push(...diffJson(objA[k], objB[k], p));
  }
  return out;
}

export function mount(root: HTMLElement): CleanupFn {
  root.innerHTML = `
    <div class="toolbar">
      <button type="button" class="btn btn-primary" id="j-fmt">Format (2sp)</button>
      <button type="button" class="btn" id="j-min">Minify</button>
      <button type="button" class="btn" id="j-sort">Sort Keys</button>
      <button type="button" class="btn" id="j-yaml">→ YAML</button>
      <button type="button" class="btn" id="j-csv">→ CSV</button>
      <button type="button" class="btn" id="j-xml">→ XML</button>
      <button type="button" class="btn" id="j-diff-mode">Diff Mode</button>
      <button type="button" class="btn" id="j-sample">Sample</button>
      <button type="button" class="btn" id="j-copy">Copy Output</button>
    </div>

    <div class="split-2">
      <div class="field">
        <label for="j-in" id="j-in-label">Input JSON</label>
        <textarea id="j-in" class="code-area" spellcheck="false" placeholder='{"hello": "world"}'></textarea>
      </div>
      <div class="field">
        <label for="j-out" id="j-out-label">Output</label>
        <textarea id="j-out" class="code-area" spellcheck="false" placeholder="Result appears here..."></textarea>
      </div>
    </div>
    <p class="status-msg" id="j-status"></p>
  `;

  const inp = root.querySelector('#j-in') as HTMLTextAreaElement;
  const out = root.querySelector('#j-out') as HTMLTextAreaElement;
  const outLabel = root.querySelector('#j-out-label') as HTMLElement;
  const status = root.querySelector('#j-status') as HTMLElement;
  const diffBtn = root.querySelector('#j-diff-mode') as HTMLButtonElement;

  let diffMode = false;
  inp.value = SAMPLE_JSON;

  const setOk = (msg: string) => {
    status.textContent = msg;
    status.className = 'status-msg status-ok';
  };
  const setErr = (msg: string) => {
    status.textContent = msg;
    status.className = 'status-msg status-err';
  };

  const parseIn = () => JSON.parse(inp.value);

  const run = (fn: (v: unknown) => string, label: string) => {
    try {
      const parsed = parseIn();
      out.value = fn(parsed);
      outLabel.textContent = label;
      setOk(`Valid JSON · ${label} (${out.value.length.toLocaleString()} chars)`);
    } catch (e) {
      setErr(`JSON Error: ${(e as Error).message}`);
    }
  };

  root.querySelector('#j-fmt')!.addEventListener('click', () => run((v) => JSON.stringify(v, null, 2), 'Formatted JSON'));
  root.querySelector('#j-min')!.addEventListener('click', () => run((v) => JSON.stringify(v), 'Minified JSON'));
  root.querySelector('#j-sort')!.addEventListener('click', () => run((v) => JSON.stringify(sortDeep(v), null, 2), 'Sorted JSON'));
  root.querySelector('#j-yaml')!.addEventListener('click', () => run((v) => toYaml(v), 'YAML Output'));
  root.querySelector('#j-csv')!.addEventListener('click', () => run((v) => toCsv(v), 'CSV Output'));
  root.querySelector('#j-xml')!.addEventListener('click', () => run((v) => `<?xml version="1.0" encoding="UTF-8"?>\n${toXml(v)}`, 'XML Output'));

  diffBtn.addEventListener('click', () => {
    if (!diffMode) {
      diffMode = true;
      diffBtn.classList.add('active');
      diffBtn.textContent = 'Compare A vs B';
      outLabel.textContent = 'JSON B (paste second JSON here, then click Compare)';
      if (!out.value.trim()) out.value = inp.value;
      setOk('Diff Mode: edit JSON B on the right, then click "Compare A vs B".');
      return;
    }
    try {
      const a = JSON.parse(inp.value);
      const b = JSON.parse(out.value);
      const lines = diffJson(a, b);
      diffMode = false;
      diffBtn.classList.remove('active');
      diffBtn.textContent = 'Diff Mode';
      outLabel.textContent = 'Diff Result';
      out.value = lines.length ? lines.join('\n') : 'No differences — both JSON documents are structurally identical.';
      setOk(`Diff complete: ${lines.length} change(s) found.`);
    } catch (e) {
      setErr(`Diff parse error: ${(e as Error).message}`);
    }
  });

  root.querySelector('#j-sample')!.addEventListener('click', () => {
    inp.value = SAMPLE_JSON;
    run((v) => JSON.stringify(v, null, 2), 'Formatted JSON');
  });

  root.querySelector('#j-copy')!.addEventListener('click', async () => {
    await navigator.clipboard.writeText(out.value);
    setOk('Copied output to clipboard!');
  });

  run((v) => JSON.stringify(v, null, 2), 'Formatted JSON');
  return () => {};
}
