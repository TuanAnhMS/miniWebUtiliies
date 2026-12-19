import { useMemo, useState } from 'react';

interface DiffLine {
  type: 'same' | 'add' | 'del';
  text: string;
}

function lcsDiff(a: string[], b: string[], norm: (s: string) => string): DiffLine[] {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = norm(a[i]) === norm(b[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (norm(a[i]) === norm(b[j])) {
      out.push({ type: 'same', text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ type: 'del', text: a[i++] });
    } else {
      out.push({ type: 'add', text: b[j++] });
    }
  }
  while (i < m) out.push({ type: 'del', text: a[i++] });
  while (j < n) out.push({ type: 'add', text: b[j++] });
  return out;
}

export default function DiffTool() {
  const [left, setLeft] = useState('server {\n  listen 80;\n  server_name example.com;\n  gzip off;\n}');
  const [right, setRight] = useState('server {\n  listen 443 ssl http2;\n  server_name example.com;\n  gzip on;\n  brotli on;\n}');
  const [ignoreWs, setIgnoreWs] = useState(false);

  const lines = useMemo(() => {
    const norm = (s: string) => (ignoreWs ? s.trim().replace(/\s+/g, ' ') : s);
    return lcsDiff(left.split(/\r?\n/), right.split(/\r?\n/), norm);
  }, [left, right, ignoreWs]);

  const added = lines.filter((l) => l.type === 'add').length;
  const removed = lines.filter((l) => l.type === 'del').length;

  return (
    <>
      <div className="toolbar">
        <label className="btn" style={{ gap: 6 }}>
          <input type="checkbox" checked={ignoreWs} onChange={(e) => setIgnoreWs(e.target.checked)} />
          Ignore Whitespace
        </label>
        <span className="badge badge-live">+{added} added</span>
        <span className="badge" style={{ background: '#ffe4e6', color: '#be123c' }}>-{removed} removed</span>
      </div>

      <div className="split-2" style={{ marginBottom: 16 }}>
        <div className="field"><label htmlFor="d-a">Original (A)</label><textarea id="d-a" className="code-area" style={{ minHeight: 180 }} value={left} onChange={(e) => setLeft(e.target.value)} /></div>
        <div className="field"><label htmlFor="d-b">Modified (B)</label><textarea id="d-b" className="code-area" style={{ minHeight: 180 }} value={right} onChange={(e) => setRight(e.target.value)} /></div>
      </div>

      <div className="table-wrap" style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>
        {lines.map((l, i) => (
          <div
            key={i}
            style={{
              padding: '3px 12px',
              whiteSpace: 'pre-wrap',
              background: l.type === 'add' ? 'rgba(16,185,129,0.16)' : l.type === 'del' ? 'rgba(239,68,68,0.15)' : 'transparent',
              color: l.type === 'add' ? 'var(--ok)' : l.type === 'del' ? 'var(--crit)' : 'var(--fg)',
            }}
          >
            {l.type === 'add' ? '+ ' : l.type === 'del' ? '- ' : '  '}
            {l.text}
          </div>
        ))}
      </div>
    </>
  );
}
