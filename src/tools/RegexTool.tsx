import { useMemo, useState } from 'react';

const PRESETS = [
  { label: 'Email', pat: '[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}', flags: 'g', text: 'Contact alice@example.com or support@miniwebutilities.dev today.' },
  { label: 'URL', pat: 'https?://[\\w.-]+(?:/[\\w./?%&=-]*)?', flags: 'g', text: 'Visit https://github.com/TuanAnhMS/miniWebUtiliies or http://localhost:4175/mic/' },
  { label: 'IPv4', pat: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', flags: 'g', text: 'Servers: 192.168.1.251, 10.0.0.1, and 8.8.8.8 responded.' },
  { label: 'ISO Date', pat: '(\\d{4})-(\\d{2})-(\\d{2})', flags: 'g', text: 'Released on 2026-12-19, updated 2027-01-05.' },
];

export default function RegexTool() {
  const [pattern, setPattern] = useState(PRESETS[0].pat);
  const [flags, setFlags] = useState(PRESETS[0].flags);
  const [text, setText] = useState(PRESETS[0].text);

  const result = useMemo(() => {
    try {
      const safeFlags = flags.includes('g') ? flags : `${flags}g`;
      const re = new RegExp(pattern, safeFlags);
      const matches: { full: string; index: number; groups: string[] }[] = [];
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = re.exec(text)) !== null && guard++ < 500) {
        matches.push({ full: m[0], index: m.index, groups: m.slice(1) });
        if (m[0] === '') re.lastIndex++;
      }
      const parts: { text: string; hit: boolean }[] = [];
      let pos = 0;
      for (const hit of matches) {
        if (hit.index > pos) parts.push({ text: text.slice(pos, hit.index), hit: false });
        parts.push({ text: hit.full, hit: true });
        pos = hit.index + hit.full.length;
      }
      if (pos < text.length) parts.push({ text: text.slice(pos), hit: false });
      return { error: '', matches, parts };
    } catch (e) {
      return { error: (e as Error).message, matches: [], parts: [{ text, hit: false }] };
    }
  }, [pattern, flags, text]);

  return (
    <>
      <div className="toolbar">
        {PRESETS.map((p) => (
          <button key={p.label} type="button" className="btn" onClick={() => { setPattern(p.pat); setFlags(p.flags); setText(p.text); }}>
            {p.label}
          </button>
        ))}
      </div>

      <div className="field-grid">
        <div className="field" style={{ gridColumn: 'span 2' }}>
          <label htmlFor="rx-pat">Regular Expression</label>
          <input id="rx-pat" value={pattern} onChange={(e) => setPattern(e.target.value)} style={{ fontFamily: 'var(--font-mono)' }} />
        </div>
        <div className="field">
          <label htmlFor="rx-flg">Flags (g, i, m, s, u)</label>
          <input id="rx-flg" value={flags} onChange={(e) => setFlags(e.target.value.replace(/[^gimsuy]/g, ''))} style={{ fontFamily: 'var(--font-mono)' }} />
        </div>
      </div>

      <div className="split-2">
        <div className="field">
          <label htmlFor="rx-txt">Test String</label>
          <textarea id="rx-txt" className="code-area" style={{ minHeight: 190 }} value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <div className="field">
          <label>Highlighted Matches ({result.matches.length})</label>
          <div className="code-area" style={{ minHeight: 190, whiteSpace: 'pre-wrap', overflow: 'auto' }}>
            {result.parts.map((p, i) =>
              p.hit ? (
                <mark key={i} style={{ background: '#fde047', color: '#0f172a', borderRadius: 4, padding: '0 2px' }}>
                  {p.text || '∅'}
                </mark>
              ) : (
                <span key={i}>{p.text}</span>
              )
            )}
          </div>
        </div>
      </div>

      {result.error ? (
        <p className="status-msg status-err">Regex Error: {result.error}</p>
      ) : (
        result.matches.length > 0 && (
          <div className="table-wrap" style={{ marginTop: 14 }}>
            <table className="data-table">
              <thead><tr><th>#</th><th>Index</th><th>Match</th><th>Capture Groups</th></tr></thead>
              <tbody>
                {result.matches.slice(0, 100).map((m, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{m.index}</td>
                    <td><code>{m.full}</code></td>
                    <td>{m.groups.length ? m.groups.map((g, gi) => `$${gi + 1}="${g ?? ''}"`).join(', ') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </>
  );
}
