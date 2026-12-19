import { useMemo, useState } from 'react';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').padEnd(6, '0');
  return [parseInt(clean.slice(0, 2), 16), parseInt(clean.slice(2, 4), 16), parseInt(clean.slice(4, 6), 16)];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export default function ColorTool() {
  const [fg, setFg] = useState('#0f172a');
  const [bg, setBg] = useState('#f6f9fc');
  const [accent, setAccent] = useState('#0284c7');

  const stats = useMemo(() => {
    const rgb = hexToRgb(accent);
    const hsl = rgbToHsl(...rgb);
    const l1 = luminance(fg);
    const l2 = luminance(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    return {
      rgb: `rgb(${rgb.join(', ')})`,
      hsl: `hsl(${hsl[0]}deg ${hsl[1]}% ${hsl[2]}%)`,
      ratio: ratio.toFixed(2),
      aa: ratio >= 4.5,
      aaa: ratio >= 7.0,
    };
  }, [fg, bg, accent]);

  const gradCss = `background: linear-gradient(135deg, ${accent}, #6366f1);`;

  return (
    <>
      <div className="field-grid">
        <div className="field"><label>Primary Color ({accent})</label><input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} style={{ height: 46, padding: 4 }} /></div>
        <div className="field"><label>Text Color ({fg})</label><input type="color" value={fg} onChange={(e) => setFg(e.target.value)} style={{ height: 46, padding: 4 }} /></div>
        <div className="field"><label>Background Color ({bg})</label><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} style={{ height: 46, padding: 4 }} /></div>
      </div>

      <div className="stat-row">
        <div className="stat-card"><div className="stat-label">HEX</div><div className="stat-val" style={{ fontSize: 17 }}>{accent.toUpperCase()}</div></div>
        <div className="stat-card"><div className="stat-label">RGB</div><div className="stat-val" style={{ fontSize: 17 }}>{stats.rgb}</div></div>
        <div className="stat-card"><div className="stat-label">HSL</div><div className="stat-val" style={{ fontSize: 17 }}>{stats.hsl}</div></div>
        <div className="stat-card">
          <div className="stat-label">WCAG Contrast</div>
          <div className="stat-val" style={{ fontSize: 17, color: stats.aa ? 'var(--ok)' : 'var(--crit)' }}>
            {stats.ratio}:1 ({stats.aaa ? 'AAA' : stats.aa ? 'AA' : 'Fail'})
          </div>
        </div>
      </div>

      <div style={{ padding: 24, borderRadius: 14, border: '1px solid var(--line)', background: bg, color: fg, marginBottom: 16 }}>
        <h3 style={{ margin: '0 0 6px' }}>Live Contrast Preview</h3>
        <p style={{ margin: 0 }}>The quick brown fox jumps over the lazy dog. 1234567890</p>
      </div>

      <div style={{ height: 64, borderRadius: 12, background: `linear-gradient(135deg, ${accent}, #6366f1)`, marginBottom: 10 }} />
      <pre className="cmd-box">{gradCss}</pre>
    </>
  );
}
