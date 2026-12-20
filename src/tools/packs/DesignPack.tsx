import { useEffect, useRef, useState } from 'react';

function downloadCanvas(canvas: HTMLCanvasElement, filename: string, mime = 'image/png') {
  const a = document.createElement('a');
  a.href = canvas.toDataURL(mime, 0.92);
  a.download = filename;
  a.click();
}

function loadImageFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
    img.src = url;
  });
}

function CropTool() {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [ratio, setRatio] = useState<'1:1' | '16:9' | '9:16' | '4:3' | 'free'>('1:1');
  const [scale, setScale] = useState(100);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !img) return;
    let w = img.naturalWidth;
    let h = img.naturalHeight;
    if (ratio !== 'free') {
      const [rw, rh] = ratio.split(':').map(Number);
      const target = rw / rh;
      if (w / h > target) w = Math.round(h * target);
      else h = Math.round(w / target);
    }
    const sx = Math.round((img.naturalWidth - w) / 2);
    const sy = Math.round((img.naturalHeight - h) / 2);
    const outW = Math.max(16, Math.round((w * scale) / 100));
    const outH = Math.max(16, Math.round((h * scale) / 100));
    c.width = outW; c.height = outH;
    c.getContext('2d')?.drawImage(img, sx, sy, w, h, 0, 0, outW, outH);
  }, [img, ratio, scale]);

  return (
    <>
      <div className="toolbar">
        <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setImg(await loadImageFile(f)); }} />
        <select className="select" value={ratio} onChange={(e) => setRatio(e.target.value as '1:1' | '16:9' | '9:16' | '4:3' | 'free')}>
          <option value="1:1">1:1 Square</option>
          <option value="16:9">16:9 Landscape</option>
          <option value="9:16">9:16 Portrait</option>
          <option value="4:3">4:3 Classic</option>
          <option value="free">Original</option>
        </select>
        <label>Scale {scale}% <input type="range" min={10} max={100} value={scale} onChange={(e) => setScale(Number(e.target.value))} /></label>
        {img && <button className="btn btn-primary" onClick={() => canvasRef.current && downloadCanvas(canvasRef.current, `cropped-${ratio}.png`)}>Download PNG</button>}
      </div>
      <canvas ref={canvasRef} style={{ maxWidth: '100%', marginTop: 12, borderRadius: 10, border: '1px solid var(--border)' }} />
    </>
  );
}

function WatermarkTool() {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [text, setText] = useState('© MiniWebUtilities');
  const [opacity, setOpacity] = useState(0.35);
  const [tiled, setTiled] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !img) return;
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    const fs = Math.max(20, Math.round(c.width / 22));
    ctx.font = `700 ${fs}px system-ui, sans-serif`;
    if (tiled) {
      ctx.rotate(-Math.PI / 6);
      for (let y = -c.height; y < c.height * 2; y += fs * 4) {
        for (let x = -c.width; x < c.width * 2; x += fs * 10) {
          ctx.strokeText(text, x, y); ctx.fillText(text, x, y);
        }
      }
    } else {
      ctx.textAlign = 'right';
      ctx.strokeText(text, c.width - 24, c.height - 24);
      ctx.fillText(text, c.width - 24, c.height - 24);
    }
    ctx.restore();
  }, [img, text, opacity, tiled]);

  return (
    <>
      <div className="toolbar">
        <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setImg(await loadImageFile(f)); }} />
        <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Watermark text" />
        <label>Opacity {Math.round(opacity * 100)}% <input type="range" min={0.1} max={1} step={0.05} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} /></label>
        <label><input type="checkbox" checked={tiled} onChange={(e) => setTiled(e.target.checked)} /> Tile Diagonal</label>
        {img && <button className="btn btn-primary" onClick={() => canvasRef.current && downloadCanvas(canvasRef.current, 'watermarked.png')}>Download PNG</button>}
      </div>
      <canvas ref={canvasRef} style={{ maxWidth: '100%', marginTop: 12, borderRadius: 10, border: '1px solid var(--border)' }} />
    </>
  );
}

function MemeTool() {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [top, setTop] = useState('WHEN IT RUNS 100% LOCALLY');
  const [bottom, setBottom] = useState('ZERO BACKEND, ZERO LAG');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    c.width = img ? img.naturalWidth : 640;
    c.height = img ? img.naturalHeight : 420;
    const ctx = c.getContext('2d')!;
    if (img) ctx.drawImage(img, 0, 0);
    else {
      const g = ctx.createLinearGradient(0, 0, c.width, c.height);
      g.addColorStop(0, '#0ea5e9'); g.addColorStop(1, '#6366f1');
      ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height);
    }
    const fs = Math.max(24, Math.round(c.width / 14));
    ctx.font = `900 ${fs}px Impact, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = Math.max(3, Math.round(fs / 10));
    if (top) { ctx.strokeText(top, c.width / 2, fs + 16); ctx.fillText(top, c.width / 2, fs + 16); }
    if (bottom) { ctx.strokeText(bottom, c.width / 2, c.height - 20); ctx.fillText(bottom, c.width / 2, c.height - 20); }
  }, [img, top, bottom]);

  return (
    <>
      <div className="toolbar">
        <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setImg(await loadImageFile(f)); }} />
        <input className="input" value={top} onChange={(e) => setTop(e.target.value)} placeholder="Top caption" />
        <input className="input" value={bottom} onChange={(e) => setBottom(e.target.value)} placeholder="Bottom caption" />
        <button className="btn btn-primary" onClick={() => canvasRef.current && downloadCanvas(canvasRef.current, 'meme.png')}>Download PNG</button>
      </div>
      <canvas ref={canvasRef} style={{ maxWidth: '100%', marginTop: 12, borderRadius: 10 }} />
    </>
  );
}

function BlurTool() {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [brush, setBrush] = useState(28);
  const [drawing, setDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !img) return;
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext('2d')?.drawImage(img, 0, 0);
  }, [img]);

  const pixelateAt = (clientX: number, clientY: number) => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const x = Math.round(((clientX - rect.left) / rect.width) * c.width);
    const y = Math.round(((clientY - rect.top) / rect.height) * c.height);
    const ctx = c.getContext('2d')!;
    const block = 12;
    const r = brush;
    for (let py = Math.max(0, y - r); py < Math.min(c.height, y + r); py += block) {
      for (let px = Math.max(0, x - r); px < Math.min(c.width, x + r); px += block) {
        const d = ctx.getImageData(px, py, 1, 1).data;
        ctx.fillStyle = `rgb(${d[0]},${d[1]},${d[2]})`;
        ctx.fillRect(px, py, block, block);
      }
    }
  };

  return (
    <>
      <div className="toolbar">
        <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setImg(await loadImageFile(f)); }} />
        <label>Brush {brush}px <input type="range" min={12} max={80} value={brush} onChange={(e) => setBrush(Number(e.target.value))} /></label>
        {img && <button className="btn btn-primary" onClick={() => canvasRef.current && downloadCanvas(canvasRef.current, 'redacted.png')}>Download PNG</button>}
      </div>
      <p className="status-msg">Upload an image and drag over faces, emails, or license plates to pixelate them.</p>
      <canvas
        ref={canvasRef}
        onMouseDown={(e) => { setDrawing(true); pixelateAt(e.clientX, e.clientY); }}
        onMouseMove={(e) => { if (drawing) pixelateAt(e.clientX, e.clientY); }}
        onMouseUp={() => setDrawing(false)}
        onMouseLeave={() => setDrawing(false)}
        style={{ maxWidth: '100%', cursor: 'crosshair', borderRadius: 10, border: '1px solid var(--border)' }}
      />
    </>
  );
}

function ExifTool() {
  const [info, setInfo] = useState<{ name: string; size: number; hasExif: boolean; hasGps: boolean; cleanUrl: string } | null>(null);

  const onFile = async (f?: File) => {
    if (!f) return;
    const buf = new Uint8Array(await f.arrayBuffer());
    const text = new TextDecoder('latin1').decode(buf.slice(0, 65536));
    const hasExif = text.includes('Exif\0\0');
    const hasGps = text.includes('GPS');
    const img = await loadImageFile(f);
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext('2d')?.drawImage(img, 0, 0);
    setInfo({ name: f.name, size: f.size, hasExif, hasGps, cleanUrl: c.toDataURL('image/jpeg', 0.94) });
  };

  return (
    <>
      <input type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} />
      {info && (
        <div className="stat-card" style={{ marginTop: 12 }}>
          <div className="stat-row">
            <div className="stat-card"><div className="stat-label">File</div><div className="stat-val" style={{ fontSize: 15 }}>{info.name}</div></div>
            <div className="stat-card"><div className="stat-label">EXIF Header</div><div className="stat-val">{info.hasExif ? 'Detected' : 'None'}</div></div>
            <div className="stat-card"><div className="stat-label">GPS Tag Hint</div><div className="stat-val">{info.hasGps ? 'Found' : 'Clean'}</div></div>
          </div>
          <a className="btn btn-primary" style={{ marginTop: 12, display: 'inline-block' }} href={info.cleanUrl} download={`clean-${info.name.replace(/\.[^.]+$/, '')}.jpg`}>
            Download EXIF-Stripped Image
          </a>
        </div>
      )}
    </>
  );
}

function IcoTool() {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const sizes = [16, 32, 48, 180, 192, 512];

  const downloadSize = (sz: number) => {
    if (!img) return;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    c.getContext('2d')?.drawImage(img, 0, 0, sz, sz);
    downloadCanvas(c, `icon-${sz}x${sz}.png`);
  };

  return (
    <>
      <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setImg(await loadImageFile(f)); }} />
      {img && (
        <div className="toolbar" style={{ marginTop: 12 }}>
          {sizes.map((sz) => (
            <button key={sz} className="btn" onClick={() => downloadSize(sz)}>Download {sz}×{sz} PNG</button>
          ))}
        </div>
      )}
    </>
  );
}

function ShadowTool() {
  const [x, setX] = useState(0);
  const [y, setY] = useState(14);
  const [blur, setBlur] = useState(34);
  const [spread, setSpread] = useState(-6);
  const [alpha, setAlpha] = useState(0.18);
  const [glass, setGlass] = useState(true);
  const css = `box-shadow: ${x}px ${y}px ${blur}px ${spread}px rgba(15, 23, 42, ${alpha});${glass ? '\nbackdrop-filter: blur(14px);\nbackground: rgba(255, 255, 255, 0.72);' : ''}`;

  return (
    <div className="split">
      <div className="stat-card">
        <label>X Offset ({x}px) <input type="range" min={-40} max={40} value={x} onChange={(e) => setX(Number(e.target.value))} style={{ width: '100%' }} /></label>
        <label>Y Offset ({y}px) <input type="range" min={-40} max={60} value={y} onChange={(e) => setY(Number(e.target.value))} style={{ width: '100%' }} /></label>
        <label>Blur ({blur}px) <input type="range" min={0} max={100} value={blur} onChange={(e) => setBlur(Number(e.target.value))} style={{ width: '100%' }} /></label>
        <label>Spread ({spread}px) <input type="range" min={-30} max={30} value={spread} onChange={(e) => setSpread(Number(e.target.value))} style={{ width: '100%' }} /></label>
        <label>Opacity ({alpha}) <input type="range" min={0.05} max={0.6} step={0.01} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} style={{ width: '100%' }} /></label>
        <label style={{ display: 'block', marginTop: 8 }}><input type="checkbox" checked={glass} onChange={(e) => setGlass(e.target.checked)} /> Glassmorphism</label>
        <pre style={{ marginTop: 10, fontSize: 12 }}>{css}</pre>
        <button className="btn btn-primary btn-sm" onClick={() => navigator.clipboard?.writeText(css)}>Copy CSS</button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 240, borderRadius: 14, background: 'linear-gradient(135deg,#e0f2fe,#ede9fe)' }}>
        <div style={{ width: 200, height: 120, borderRadius: 16, display: 'grid', placeItems: 'center', fontWeight: 700, background: glass ? 'rgba(255,255,255,0.72)' : '#fff', backdropFilter: glass ? 'blur(14px)' : undefined, boxShadow: `${x}px ${y}px ${blur}px ${spread}px rgba(15,23,42,${alpha})` }}>
          Preview Card
        </div>
      </div>
    </div>
  );
}

function GridTool() {
  const [cols, setCols] = useState(3);
  const [rows, setRows] = useState(2);
  const [gap, setGap] = useState(14);
  const css = `.grid {\n  display: grid;\n  grid-template-columns: repeat(${cols}, minmax(0, 1fr));\n  grid-template-rows: repeat(${rows}, auto);\n  gap: ${gap}px;\n}`;

  return (
    <>
      <div className="toolbar">
        <label>Columns: {cols} <input type="range" min={1} max={6} value={cols} onChange={(e) => setCols(Number(e.target.value))} /></label>
        <label>Rows: {rows} <input type="range" min={1} max={5} value={rows} onChange={(e) => setRows(Number(e.target.value))} /></label>
        <label>Gap: {gap}px <input type="range" min={0} max={36} value={gap} onChange={(e) => setGap(Number(e.target.value))} /></label>
        <button className="btn btn-primary btn-sm" onClick={() => navigator.clipboard?.writeText(css)}>Copy CSS</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap, marginTop: 14 }}>
        {Array.from({ length: cols * rows }, (_, i) => (
          <div key={i} className="stat-card" style={{ textAlign: 'center', padding: 20 }}>Cell {i + 1}</div>
        ))}
      </div>
      <pre className="stat-card" style={{ marginTop: 12, fontSize: 12 }}>{css}</pre>
    </>
  );
}

function RadiusTool() {
  const [v, setV] = useState([62, 38, 46, 54, 48, 52, 60, 40]);
  const br = `${v[0]}% ${v[1]}% ${v[2]}% ${v[3]}% / ${v[4]}% ${v[5]}% ${v[6]}% ${v[7]}%`;

  return (
    <div className="split">
      <div className="stat-card">
        {v.map((n, i) => (
          <label key={i} style={{ display: 'block', fontSize: 12 }}>
            Point {i + 1}: {n}%
            <input type="range" min={10} max={90} value={n} onChange={(e) => { const next = [...v]; next[i] = Number(e.target.value); setV(next); }} style={{ width: '100%' }} />
          </label>
        ))}
        <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }} onClick={() => navigator.clipboard?.writeText(`border-radius: ${br};`)}>Copy CSS</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <div style={{ width: 200, height: 200, borderRadius: br, background: 'linear-gradient(135deg,#06b6d4,#6366f1)' }} />
        <code style={{ fontSize: 12 }}>border-radius: {br};</code>
      </div>
    </div>
  );
}

function SpriteTool() {
  const [imgs, setImgs] = useState<HTMLImageElement[]>([]);
  const [dir, setDir] = useState<'row' | 'col'>('row');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !imgs.length) return;
    if (dir === 'row') {
      c.width = imgs.reduce((s, i) => s + i.naturalWidth, 0);
      c.height = Math.max(...imgs.map((i) => i.naturalHeight));
      const ctx = c.getContext('2d')!;
      let x = 0;
      for (const i of imgs) { ctx.drawImage(i, x, 0); x += i.naturalWidth; }
    } else {
      c.width = Math.max(...imgs.map((i) => i.naturalWidth));
      c.height = imgs.reduce((s, i) => s + i.naturalHeight, 0);
      const ctx = c.getContext('2d')!;
      let y = 0;
      for (const i of imgs) { ctx.drawImage(i, 0, y); y += i.naturalHeight; }
    }
  }, [imgs, dir]);

  return (
    <>
      <div className="toolbar">
        <input type="file" accept="image/*" multiple onChange={async (e) => {
          const files = Array.from(e.target.files ?? []);
          setImgs(await Promise.all(files.map(loadImageFile)));
        }} />
        <select className="select" value={dir} onChange={(e) => setDir(e.target.value as 'row' | 'col')}>
          <option value="row">Horizontal Strip</option>
          <option value="col">Vertical Strip</option>
        </select>
        {imgs.length > 0 && <button className="btn btn-primary" onClick={() => canvasRef.current && downloadCanvas(canvasRef.current, 'sprite.png')}>Download Sprite PNG</button>}
      </div>
      <canvas ref={canvasRef} style={{ maxWidth: '100%', marginTop: 12, borderRadius: 10, border: '1px solid var(--border)' }} />
    </>
  );
}

export default function DesignPack({ slug }: { slug: string }) {
  switch (slug) {
    case 'crop': return <CropTool />;
    case 'wm': return <WatermarkTool />;
    case 'meme': return <MemeTool />;
    case 'blur': return <BlurTool />;
    case 'exif': return <ExifTool />;
    case 'ico': return <IcoTool />;
    case 'shadow': return <ShadowTool />;
    case 'grid': return <GridTool />;
    case 'radius': return <RadiusTool />;
    case 'sprite': return <SpriteTool />;
    default: return <p className="status-msg">Tool not found.</p>;
  }
}
