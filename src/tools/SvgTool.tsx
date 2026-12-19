import { useMemo, useState } from 'react';

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <!-- Sample icon -->
  <rect width="64" height="64" rx="16" fill="#0ea5e9"/>
  <path d="M16 42L24 22l8 14 8-14 8 20" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

function optimizeSvg(src: string): string {
  return src
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<\?xml[\s\S]*?\?>/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .trim();
}

export default function SvgTool() {
  const [raw, setRaw] = useState(SAMPLE_SVG);
  const optimized = useMemo(() => optimizeSvg(raw), [raw]);
  const saved = raw.length ? Math.round((1 - optimized.length / raw.length) * 100) : 0;

  const exportPng = (size: number) => {
    const blob = new Blob([optimized], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      c.getContext('2d')!.drawImage(img, 0, 0, size, size);
      URL.revokeObjectURL(url);
      const a = document.createElement('a');
      a.href = c.toDataURL('image/png');
      a.download = `icon-${size}x${size}.png`;
      a.click();
    };
    img.src = url;
  };

  return (
    <>
      <div className="toolbar">
        <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
          Open SVG File
          <input type="file" accept=".svg,image/svg+xml" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setRaw(await f.text()); }} />
        </label>
        {[32, 64, 128, 256, 512].map((sz) => (
          <button key={sz} type="button" className="btn" onClick={() => exportPng(sz)}>Export {sz}px PNG</button>
        ))}
        <button type="button" className="btn" onClick={() => void navigator.clipboard.writeText(optimized)}>Copy Minified SVG</button>
      </div>

      <div className="stat-row">
        <div className="stat-card"><div className="stat-label">Original</div><div className="stat-val">{raw.length} B</div></div>
        <div className="stat-card"><div className="stat-label">Optimized</div><div className="stat-val">{optimized.length} B</div></div>
        <div className="stat-card"><div className="stat-label">Saved</div><div className="stat-val" style={{ color: 'var(--ok)' }}>{saved}%</div></div>
      </div>

      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-end', flexWrap: 'wrap', padding: 16, background: 'var(--bg)', borderRadius: 12, border: '1px solid var(--line)', marginBottom: 16 }}>
        {[128, 64, 32, 16].map((sz) => (
          <div key={sz} style={{ textAlign: 'center', fontSize: 12, color: 'var(--muted)' }}>
            <div style={{ width: sz, height: sz, margin: '0 auto 6px' }} dangerouslySetInnerHTML={{ __html: optimized.replace(/<svg/, `<svg width="${sz}" height="${sz}"`) }} />
            {sz}×{sz}
          </div>
        ))}
      </div>

      <div className="split-2">
        <div className="field"><label>Source SVG</label><textarea className="code-area" style={{ minHeight: 180 }} value={raw} onChange={(e) => setRaw(e.target.value)} /></div>
        <div className="field"><label>Optimized SVG</label><textarea className="code-area" style={{ minHeight: 180 }} readOnly value={optimized} /></div>
      </div>
    </>
  );
}
