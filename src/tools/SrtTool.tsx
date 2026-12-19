import { useMemo, useState } from 'react';

const SAMPLE_SRT = `1
00:00:01,000 --> 00:00:04,200
Welcome to MiniWebUtilities!

2
00:00:05,500 --> 00:00:09,000
Shift timestamps or convert SRT to WebVTT locally.`;

function parseMs(ts: string): number {
  const m = ts.trim().replace('.', ',').match(/(\d+):(\d+):(\d+),(\d+)/);
  if (!m) return 0;
  return ((Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3])) * 1000) + Number(m[4].padEnd(3, '0').slice(0, 3));
}

function fmtMs(ms: number, vtt: boolean): string {
  const safe = Math.max(0, Math.round(ms));
  const h = Math.floor(safe / 3600000);
  const m = Math.floor((safe % 3600000) / 60000);
  const s = Math.floor((safe % 60000) / 1000);
  const r = safe % 1000;
  const sep = vtt ? '.' : ',';
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${sep}${String(r).padStart(3, '0')}`;
}

export default function SrtTool() {
  const [raw, setRaw] = useState(SAMPLE_SRT);
  const [shiftMs, setShiftMs] = useState(0);
  const [target, setTarget] = useState<'srt' | 'vtt'>('srt');
  const [stripHtml, setStripHtml] = useState(false);

  const output = useMemo(() => {
    const blocks = raw.replace(/^WEBVTT[^\n]*\n+/, '').trim().split(/\r?\n\r?\n+/);
    const out: string[] = [];
    let idx = 1;
    for (const b of blocks) {
      const lines = b.split(/\r?\n/);
      const tsLineIdx = lines.findIndex((l) => l.includes('-->'));
      if (tsLineIdx < 0) continue;
      const [a, rest] = lines[tsLineIdx].split('-->');
      const start = fmtMs(parseMs(a) + shiftMs, target === 'vtt');
      const end = fmtMs(parseMs(rest.trim().split(' ')[0]) + shiftMs, target === 'vtt');
      let text = lines.slice(tsLineIdx + 1).join('\n');
      if (stripHtml) text = text.replace(/<[^>]+>/g, '');
      out.push(`${target === 'srt' ? `${idx++}\n` : ''}${start} --> ${end}\n${text}`);
    }
    return (target === 'vtt' ? 'WEBVTT\n\n' : '') + out.join('\n\n');
  }, [raw, shiftMs, target, stripHtml]);

  const download = () => {
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = `subtitles.${target}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  return (
    <>
      <div className="toolbar">
        <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
          Open SRT / VTT
          <input type="file" accept=".srt,.vtt,.txt" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setRaw(await f.text()); }} />
        </label>
        <select className="lang-select" value={target} onChange={(e) => setTarget(e.target.value as 'srt' | 'vtt')}>
          <option value="srt">Output: SRT</option>
          <option value="vtt">Output: WebVTT</option>
        </select>
        <input type="number" className="lang-select" style={{ width: 150 }} value={shiftMs} onChange={(e) => setShiftMs(Number(e.target.value))} placeholder="Shift ms" title="Shift milliseconds (+/-)" />
        <label className="btn" style={{ gap: 6 }}>
          <input type="checkbox" checked={stripHtml} onChange={(e) => setStripHtml(e.target.checked)} />
          Strip HTML
        </label>
        <button type="button" className="btn btn-primary" onClick={download}>Download .{target}</button>
      </div>

      <div className="split-2">
        <div className="field"><label>Input Subtitles</label><textarea className="code-area" value={raw} onChange={(e) => setRaw(e.target.value)} /></div>
        <div className="field"><label>Output ({target.toUpperCase()}, shift {shiftMs >= 0 ? `+${shiftMs}` : shiftMs} ms)</label><textarea className="code-area" readOnly value={output} /></div>
      </div>
    </>
  );
}
