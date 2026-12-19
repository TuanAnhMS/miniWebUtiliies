import { useMemo, useState } from 'react';

const SAMPLE_LOG = `2026-12-19 08:01:02.114 INFO  [main] Server listening on 0.0.0.0:8080
2026-12-19 08:01:15.402 WARN  [gpu-fan] GPU temp 72C exceeded soft limit, boosting fan to 82%
2026-12-19 08:02:01.889 ERROR [db] Connection refused to 10.0.0.14:5432 (attempt 1)
2026-12-19 08:02:04.901 ERROR [db] Connection refused to 10.0.0.14:5432 (attempt 2)
2026-12-19 08:02:09.012 INFO  [db] Reconnected to primary pool in 14ms
2026-12-19 08:03:44.550 ERROR [webrtc] ICE gathering timeout for peer 88412
2026-12-19 08:04:10.002 DEBUG [metrics] Flushed 310 metrics in 1.2ms`;

type Level = 'ALL' | 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';

function detectLevel(line: string): Exclude<Level, 'ALL'> {
  if (/\b(ERROR|FATAL|CRIT|EXCEPTION|FAIL)\b/i.test(line)) return 'ERROR';
  if (/\b(WARN|WARNING)\b/i.test(line)) return 'WARN';
  if (/\bDEBUG|TRACE\b/i.test(line)) return 'DEBUG';
  return 'INFO';
}

function normalizeError(line: string): string {
  return line
    .replace(/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?/g, '<TS>')
    .replace(/\b\d+\b/g, '<N>')
    .trim();
}

export default function LogTool() {
  const [raw, setRaw] = useState(SAMPLE_LOG);
  const [level, setLevel] = useState<Level>('ALL');
  const [search, setSearch] = useState('');

  const analysis = useMemo(() => {
    const lines = raw.split(/\r?\n/).filter(Boolean);
    const counts = { ERROR: 0, WARN: 0, INFO: 0, DEBUG: 0 };
    const errGroups = new Map<string, number>();
    const parsed = lines.map((text, idx) => {
      const lv = detectLevel(text);
      counts[lv]++;
      if (lv === 'ERROR' || lv === 'WARN') {
        const sig = normalizeError(text);
        errGroups.set(sig, (errGroups.get(sig) ?? 0) + 1);
      }
      return { idx: idx + 1, lv, text };
    });
    const q = search.trim().toLowerCase();
    const filtered = parsed.filter((l) => (level === 'ALL' || l.lv === level) && (!q || l.text.toLowerCase().includes(q)));
    const topGroups = Array.from(errGroups.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10);
    return { counts, filtered, topGroups };
  }, [raw, level, search]);

  const exportReport = () => {
    const text = analysis.filtered.map((l) => `[${l.lv}] L${l.idx}: ${l.text}`).join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = 'filtered-logs.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  return (
    <>
      <div className="toolbar">
        <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
          Open Log File
          <input type="file" accept=".log,.txt" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setRaw(await f.text()); }} />
        </label>
        {(['ALL', 'ERROR', 'WARN', 'INFO', 'DEBUG'] as Level[]).map((lv) => (
          <button key={lv} type="button" className={`btn ${level === lv ? 'active' : ''}`} onClick={() => setLevel(lv)}>
            {lv}
          </button>
        ))}
        <input
          type="search"
          placeholder="Filter text..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="lang-select"
          style={{ flex: 1, minWidth: 160 }}
        />
        <button type="button" className="btn" onClick={exportReport}>Export Filtered</button>
      </div>

      <div className="stat-row">
        <div className="stat-card"><div className="stat-label">Errors</div><div className="stat-val" style={{ color: 'var(--crit)' }}>{analysis.counts.ERROR}</div></div>
        <div className="stat-card"><div className="stat-label">Warnings</div><div className="stat-val" style={{ color: 'var(--warn)' }}>{analysis.counts.WARN}</div></div>
        <div className="stat-card"><div className="stat-label">Info</div><div className="stat-val">{analysis.counts.INFO}</div></div>
        <div className="stat-card"><div className="stat-label">Showing</div><div className="stat-val">{analysis.filtered.length}</div></div>
      </div>

      <div className="field" style={{ marginBottom: 14 }}>
        <label htmlFor="log-in">Raw Log Input (paste or open file)</label>
        <textarea id="log-in" className="code-area" style={{ minHeight: 140 }} value={raw} onChange={(e) => setRaw(e.target.value)} />
      </div>

      {analysis.topGroups.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div className="stat-label" style={{ marginBottom: 6 }}>Grouped Errors &amp; Warnings</div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Count</th><th>Normalized Pattern</th></tr></thead>
              <tbody>
                {analysis.topGroups.map(([sig, cnt], i) => (
                  <tr key={i}><td><strong>{cnt}×</strong></td><td><code>{sig}</code></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Line</th><th>Level</th><th>Message</th></tr></thead>
          <tbody>
            {analysis.filtered.slice(0, 300).map((l) => (
              <tr key={l.idx}>
                <td>{l.idx}</td>
                <td style={{ fontWeight: 700, color: l.lv === 'ERROR' ? 'var(--crit)' : l.lv === 'WARN' ? 'var(--warn)' : 'var(--accent)' }}>{l.lv}</td>
                <td><code>{l.text}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
