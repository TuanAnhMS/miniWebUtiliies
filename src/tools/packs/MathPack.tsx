import { useEffect, useMemo, useRef, useState } from 'react';

function safeEvalMath(expr: string, xVal = 0): number {
  const clean = expr
    .replace(/\^/g, '**')
    .replace(/\b(sin|cos|tan|sqrt|abs|log|exp|pow|min|max|floor|ceil|round)\b/g, 'Math.$1')
    .replace(/\bpi\b/gi, 'Math.PI')
    .replace(/\be\b/g, 'Math.E');
  if (/[^0-9+\-*/().,\sA-Za-z_x]/.test(clean)) throw new Error('Invalid characters');
  return Number(new Function('x', `"use strict"; return (${clean});`)(xVal));
}

function SciTool() {
  const [expr, setExpr] = useState('sin(pi/4)^2 + cos(pi/4)^2 + sqrt(144)');
  const [hist, setHist] = useState<string[]>([]);
  const res = useMemo(() => {
    try { const v = safeEvalMath(expr); return Number.isFinite(v) ? String(v) : 'NaN'; }
    catch { return 'Error'; }
  }, [expr]);

  return (
    <>
      <div className="toolbar">
        <input className="input" style={{ flex: 1, fontFamily: 'monospace' }} value={expr} onChange={(e) => setExpr(e.target.value)} />
        <button className="btn btn-primary" onClick={() => setHist([`${expr} = ${res}`, ...hist.slice(0, 9)])}>Save to Tape</button>
      </div>
      <div className="stat-card" style={{ marginTop: 12 }}>
        <div className="stat-label">Result</div>
        <div className="stat-val" style={{ fontFamily: 'monospace' }}>{res}</div>
      </div>
      {hist.length > 0 && (
        <div className="stat-card" style={{ marginTop: 10, fontFamily: 'monospace', fontSize: 13 }}>
          {hist.map((h, i) => <div key={i}>{h}</div>)}
        </div>
      )}
    </>
  );
}

function MatrixTool() {
  const [m, setM] = useState([[2, 1, 3], [0, 4, 1], [1, 2, 5]]);
  const det = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
    - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
    + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const trace = m[0][0] + m[1][1] + m[2][2];
  const transpose = m[0].map((_, c) => m.map((r) => r[c]));

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 84px)', gap: 8 }}>
        {m.map((r, ri) => r.map((v, ci) => (
          <input key={`${ri}-${ci}`} className="input" type="number" value={v} onChange={(e) => {
            const n = m.map((x) => [...x]); n[ri][ci] = Number(e.target.value); setM(n);
          }} />
        )))}
      </div>
      <div className="stat-row" style={{ marginTop: 14 }}>
        <div className="stat-card"><div className="stat-label">Determinant</div><div className="stat-val">{det}</div></div>
        <div className="stat-card"><div className="stat-label">Trace</div><div className="stat-val">{trace}</div></div>
      </div>
      <div className="stat-card" style={{ marginTop: 10 }}>
        <div className="stat-label">Transpose (Aᵀ)</div>
        <pre style={{ margin: '6px 0 0', fontSize: 13 }}>{transpose.map((r) => `[ ${r.join(', ')} ]`).join('\n')}</pre>
      </div>
    </>
  );
}

function StatsTool() {
  const [raw, setRaw] = useState('12, 15, 18, 22, 22, 25, 30, 42');
  const s = useMemo(() => {
    const nums = raw.split(/[\s,;]+/).map(Number).filter((n) => !Number.isNaN(n)).sort((a, b) => a - b);
    if (!nums.length) return null;
    const sum = nums.reduce((a, b) => a + b, 0);
    const mean = sum / nums.length;
    const mid = Math.floor(nums.length / 2);
    const median = nums.length % 2 ? nums[mid] : (nums[mid - 1] + nums[mid]) / 2;
    const variance = nums.reduce((a, b) => a + (b - mean) ** 2, 0) / nums.length;
    return { count: nums.length, sum, mean, median, std: Math.sqrt(variance), min: nums[0], max: nums[nums.length - 1] };
  }, [raw]);

  return (
    <>
      <textarea className="code-area" style={{ minHeight: 90 }} value={raw} onChange={(e) => setRaw(e.target.value)} placeholder="Enter numbers separated by commas or spaces..." />
      {s && (
        <div className="stat-row" style={{ marginTop: 12 }}>
          <div className="stat-card"><div className="stat-label">Count</div><div className="stat-val">{s.count}</div></div>
          <div className="stat-card"><div className="stat-label">Mean</div><div className="stat-val">{s.mean.toFixed(3)}</div></div>
          <div className="stat-card"><div className="stat-label">Median</div><div className="stat-val">{s.median.toFixed(3)}</div></div>
          <div className="stat-card"><div className="stat-label">Std Dev</div><div className="stat-val">{s.std.toFixed(3)}</div></div>
          <div className="stat-card"><div className="stat-label">Min / Max</div><div className="stat-val" style={{ fontSize: 16 }}>{s.min} / {s.max}</div></div>
        </div>
      )}
    </>
  );
}

function PctTool() {
  const [a, setA] = useState(120);
  const [b, setB] = useState(150);
  const change = a ? ((b - a) / a) * 100 : 0;
  const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : Math.abs(x));
  const g = gcd(Math.round(a) || 1, Math.round(b) || 1);

  return (
    <>
      <div className="toolbar">
        <label>Value A: <input className="input" type="number" value={a} onChange={(e) => setA(Number(e.target.value))} style={{ width: 120 }} /></label>
        <label>Value B: <input className="input" type="number" value={b} onChange={(e) => setB(Number(e.target.value))} style={{ width: 120 }} /></label>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">% Change (A → B)</div><div className="stat-val">{change >= 0 ? '+' : ''}{change.toFixed(2)}%</div></div>
        <div className="stat-card"><div className="stat-label">A% of B</div><div className="stat-val">{((a / 100) * b).toFixed(2)}</div></div>
        <div className="stat-card"><div className="stat-label">A is ?% of B</div><div className="stat-val">{b ? ((a / b) * 100).toFixed(2) : 0}%</div></div>
        <div className="stat-card"><div className="stat-label">Simplified Ratio</div><div className="stat-val">{Math.round(a) / g}:{Math.round(b) / g}</div></div>
      </div>
    </>
  );
}

function GraphTool() {
  const [fn, setFn] = useState('sin(x) * 2 + cos(x/2)');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const W = c.width; const H = c.height;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
    ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    let started = false;
    for (let px = 0; px < W; px++) {
      const x = ((px - W / 2) / (W / 2)) * 10;
      try {
        const y = safeEvalMath(fn, x);
        if (!Number.isFinite(y)) { started = false; continue; }
        const py = H / 2 - (y / 6) * (H / 2);
        if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
      } catch { break; }
    }
    ctx.stroke();
  }, [fn]);

  return (
    <>
      <div className="toolbar">
        <label style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>y = <input className="input" style={{ flex: 1, fontFamily: 'monospace' }} value={fn} onChange={(e) => setFn(e.target.value)} /></label>
        <button className="btn btn-primary" onClick={() => {
          const c = canvasRef.current;
          if (!c) return;
          const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'graph.png'; a.click();
        }}>Export PNG</button>
      </div>
      <canvas ref={canvasRef} width={680} height={320} style={{ width: '100%', marginTop: 12, borderRadius: 10, border: '1px solid var(--border)' }} />
    </>
  );
}

const BAND_COLORS = ['Black', 'Brown', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Violet', 'Grey', 'White'];
function OhmTool() {
  const [v, setV] = useState(12);
  const [r, setR] = useState(470);
  const [b1, setB1] = useState(4);
  const [b2, setB2] = useState(7);
  const [mul, setMul] = useState(1);
  const i = r > 0 ? v / r : 0;
  const p = v * i;
  const bandOhms = (b1 * 10 + b2) * Math.pow(10, mul);

  return (
    <>
      <div className="toolbar">
        <label>Voltage (V): <input className="input" type="number" value={v} onChange={(e) => setV(Number(e.target.value))} style={{ width: 100 }} /></label>
        <label>Resistance (Ω): <input className="input" type="number" value={r} onChange={(e) => setR(Number(e.target.value))} style={{ width: 110 }} /></label>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Current (I)</div><div className="stat-val">{(i * 1000).toFixed(2)} mA</div></div>
        <div className="stat-card"><div className="stat-label">Power (P)</div><div className="stat-val">{(p * 1000).toFixed(1)} mW</div></div>
      </div>
      <div className="stat-card" style={{ marginTop: 12 }}>
        <div className="stat-label">4-Band Resistor Color Decoder</div>
        <div className="toolbar" style={{ marginTop: 8 }}>
          <select className="select" value={b1} onChange={(e) => setB1(Number(e.target.value))}>{BAND_COLORS.map((c, idx) => <option key={c} value={idx}>1st: {c} ({idx})</option>)}</select>
          <select className="select" value={b2} onChange={(e) => setB2(Number(e.target.value))}>{BAND_COLORS.map((c, idx) => <option key={c} value={idx}>2nd: {c} ({idx})</option>)}</select>
          <select className="select" value={mul} onChange={(e) => setMul(Number(e.target.value))}>{BAND_COLORS.slice(0, 7).map((c, idx) => <option key={c} value={idx}>×10^{idx} ({c})</option>)}</select>
          <strong>= {bandOhms >= 1000 ? `${(bandOhms / 1000).toFixed(2)} kΩ` : `${bandOhms} Ω`}</strong>
        </div>
      </div>
    </>
  );
}

function RaidTool() {
  const [drives, setDrives] = useState(4);
  const [tb, setTb] = useState(4);
  const modes = [
    { name: 'RAID 0 (Stripe)', usable: drives * tb, fault: '0 drives' },
    { name: 'RAID 1 (Mirror)', usable: tb, fault: `${Math.max(0, drives - 1)} drives` },
    { name: 'RAID 5 (Parity)', usable: drives >= 3 ? (drives - 1) * tb : 0, fault: '1 drive' },
    { name: 'RAID 6 (Dual Parity)', usable: drives >= 4 ? (drives - 2) * tb : 0, fault: '2 drives' },
    { name: 'RAID 10 (Stripe+Mirror)', usable: drives >= 4 && drives % 2 === 0 ? (drives / 2) * tb : 0, fault: '1 per mirror' },
  ];

  return (
    <>
      <div className="toolbar">
        <label>Drives: <input className="input" type="number" min={2} max={24} value={drives} onChange={(e) => setDrives(Number(e.target.value))} style={{ width: 90 }} /></label>
        <label>Size per Drive (TB): <input className="input" type="number" min={1} max={30} value={tb} onChange={(e) => setTb(Number(e.target.value))} style={{ width: 90 }} /></label>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        {modes.map((m) => (
          <div key={m.name} className="stat-card">
            <div className="stat-label">{m.name}</div>
            <div className="stat-val" style={{ fontSize: 18 }}>{m.usable ? `${m.usable} TB (${(m.usable * 0.9095).toFixed(1)} TiB)` : 'N/A'}</div>
            <div style={{ fontSize: 12, opacity: 0.75 }}>Tolerance: {m.fault}</div>
          </div>
        ))}
      </div>
    </>
  );
}

function BitrateTool() {
  const [mbps, setMbps] = useState(12);
  const [mins, setMins] = useState(60);
  const totalGB = (mbps * mins * 60) / 8 / 1024;
  return (
    <>
      <div className="toolbar">
        <label>Bitrate (Mbps): <input className="input" type="number" value={mbps} onChange={(e) => setMbps(Number(e.target.value))} style={{ width: 110 }} /></label>
        <label>Duration (min): <input className="input" type="number" value={mins} onChange={(e) => setMins(Number(e.target.value))} style={{ width: 110 }} /></label>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Estimated Size</div><div className="stat-val">{totalGB.toFixed(2)} GB</div></div>
        <div className="stat-card"><div className="stat-label">Per Hour</div><div className="stat-val">{((mbps * 3600) / 8 / 1024).toFixed(2)} GB/h</div></div>
        <div className="stat-card"><div className="stat-label">Data Rate</div><div className="stat-val">{(mbps / 8).toFixed(2)} MB/s</div></div>
      </div>
    </>
  );
}

function PrimeTool() {
  const [n, setN] = useState(360);
  const [b, setB] = useState(240);
  const info = useMemo(() => {
    let x = Math.max(1, Math.floor(Math.abs(n)));
    const factors: number[] = [];
    for (let d = 2; d * d <= x; d++) {
      while (x % d === 0) { factors.push(d); x /= d; }
    }
    if (x > 1) factors.push(x);
    const gcd = (u: number, v: number): number => (v ? gcd(v, u % v) : u);
    const g = gcd(Math.abs(Math.floor(n)) || 1, Math.abs(Math.floor(b)) || 1);
    return { isPrime: factors.length === 1 && n > 1, factors, gcd: g, lcm: Math.abs(Math.floor(n * b)) / g };
  }, [n, b]);

  return (
    <>
      <div className="toolbar">
        <label>Number A: <input className="input" type="number" value={n} onChange={(e) => setN(Number(e.target.value))} style={{ width: 130 }} /></label>
        <label>Number B (for GCD/LCM): <input className="input" type="number" value={b} onChange={(e) => setB(Number(e.target.value))} style={{ width: 130 }} /></label>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Primality (A)</div><div className="stat-val">{info.isPrime ? 'Prime' : 'Composite'}</div></div>
        <div className="stat-card"><div className="stat-label">Prime Factors</div><div className="stat-val" style={{ fontSize: 16 }}>{info.factors.join(' × ')}</div></div>
        <div className="stat-card"><div className="stat-label">GCD(A, B)</div><div className="stat-val">{info.gcd}</div></div>
        <div className="stat-card"><div className="stat-label">LCM(A, B)</div><div className="stat-val">{info.lcm}</div></div>
      </div>
    </>
  );
}

function RomanTool() {
  const [num, setNum] = useState(2026);
  const toRoman = (x: number) => {
    if (x <= 0 || x > 3999) return 'Out of range (1–3999)';
    const pairs: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    let v = Math.floor(x); let out = '';
    for (const [val, sym] of pairs) { while (v >= val) { out += sym; v -= val; } }
    return out;
  };
  const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const toWords = (x: number): string => {
    if (x === 0) return 'zero';
    if (x < 20) return ones[x];
    if (x < 100) return `${tens[Math.floor(x / 10)]}${x % 10 ? '-' + ones[x % 10] : ''}`;
    if (x < 1000) return `${ones[Math.floor(x / 100)]} hundred${x % 100 ? ' ' + toWords(x % 100) : ''}`;
    if (x < 1000000) return `${toWords(Math.floor(x / 1000))} thousand${x % 1000 ? ' ' + toWords(x % 1000) : ''}`;
    return String(x);
  };

  return (
    <>
      <input className="input" type="number" value={num} onChange={(e) => setNum(Number(e.target.value))} style={{ width: 180 }} />
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Roman Numeral</div><div className="stat-val">{toRoman(num)}</div></div>
        <div className="stat-card"><div className="stat-label">English Words</div><div className="stat-val" style={{ fontSize: 18 }}>{toWords(Math.max(0, Math.floor(num)))}</div></div>
      </div>
    </>
  );
}

export default function MathPack({ slug }: { slug: string }) {
  switch (slug) {
    case 'sci': return <SciTool />;
    case 'matrix': return <MatrixTool />;
    case 'stats': return <StatsTool />;
    case 'pct': return <PctTool />;
    case 'graph': return <GraphTool />;
    case 'ohm': return <OhmTool />;
    case 'raid': return <RaidTool />;
    case 'bitrate': return <BitrateTool />;
    case 'prime': return <PrimeTool />;
    case 'roman': return <RomanTool />;
    default: return <p className="status-msg">Tool not found.</p>;
  }
}
