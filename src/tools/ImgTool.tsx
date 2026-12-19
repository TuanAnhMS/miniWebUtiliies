import { useEffect, useState } from 'react';

interface ImgItem {
  name: string;
  origBytes: number;
  width: number;
  height: number;
  url: string;
  outUrl?: string;
  outBytes?: number;
  outExt?: string;
}

const fmtSize = (b: number) => (b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(2)} MB`);

export default function ImgTool() {
  const [items, setItems] = useState<ImgItem[]>([]);
  const [format, setFormat] = useState<'image/webp' | 'image/jpeg' | 'image/png'>('image/webp');
  const [quality, setQuality] = useState(85);
  const [maxWidth, setMaxWidth] = useState(1920);
  const [rotate, setRotate] = useState(0);
  const [status, setStatus] = useState('');

  useEffect(() => {
    return () => {
      items.forEach((it) => {
        URL.revokeObjectURL(it.url);
        if (it.outUrl) URL.revokeObjectURL(it.outUrl);
      });
    };
  }, []);

  const loadFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const loaded: ImgItem[] = [];
    for (const f of Array.from(files)) {
      if (!f.type.startsWith('image/')) continue;
      const url = URL.createObjectURL(f);
      const dims = await new Promise<{ w: number; h: number }>((res) => {
        const img = new Image();
        img.onload = () => res({ w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = () => res({ w: 0, h: 0 });
        img.src = url;
      });
      loaded.push({ name: f.name, origBytes: f.size, width: dims.w, height: dims.h, url });
    }
    setItems((prev) => [...prev, ...loaded]);
    setStatus(`Loaded ${loaded.length} image(s). EXIF metadata is automatically stripped on export.`);
  };

  const processAll = async () => {
    if (!items.length) return;
    const ext = format === 'image/webp' ? 'webp' : format === 'image/jpeg' ? 'jpg' : 'png';
    const next: ImgItem[] = [];
    for (const it of items) {
      const img = await new Promise<HTMLImageElement>((res, rej) => {
        const el = new Image();
        el.onload = () => res(el);
        el.onerror = rej;
        el.src = it.url;
      });
      const scale = maxWidth > 0 && img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
      const tw = Math.max(1, Math.round(img.naturalWidth * scale));
      const th = Math.max(1, Math.round(img.naturalHeight * scale));
      const swap = rotate === 90 || rotate === 270;
      const canvas = document.createElement('canvas');
      canvas.width = swap ? th : tw;
      canvas.height = swap ? tw : th;
      const ctx = canvas.getContext('2d')!;
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotate * Math.PI) / 180);
      ctx.drawImage(img, -tw / 2, -th / 2, tw, th);

      const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), format, quality / 100));
      if (it.outUrl) URL.revokeObjectURL(it.outUrl);
      next.push({ ...it, outUrl: URL.createObjectURL(blob), outBytes: blob.size, outExt: ext });
    }
    setItems(next);
    const origSum = next.reduce((a, b) => a + b.origBytes, 0);
    const outSum = next.reduce((a, b) => a + (b.outBytes ?? 0), 0);
    const saved = origSum > 0 ? Math.round((1 - outSum / origSum) * 100) : 0;
    setStatus(`Converted ${next.length} image(s) to ${ext.toUpperCase()} · ${fmtSize(origSum)} → ${fmtSize(outSum)} (${saved >= 0 ? `${saved}% smaller` : `${-saved}% larger`}).`);
  };

  return (
    <>
      <div className="toolbar">
        <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
          Select Images (Batch)
          <input type="file" accept="image/*" multiple hidden onChange={(e) => void loadFiles(e.target.files)} />
        </label>
        <button type="button" className="btn btn-primary" disabled={!items.length} onClick={() => void processAll()}>
          Convert &amp; Compress All
        </button>
        <button
          type="button"
          className="btn"
          disabled={!items.length}
          onClick={() => {
            items.forEach((it) => { URL.revokeObjectURL(it.url); if (it.outUrl) URL.revokeObjectURL(it.outUrl); });
            setItems([]);
            setStatus('');
          }}
        >
          Clear
        </button>
      </div>

      <div className="field-grid">
        <div className="field">
          <label htmlFor="img-fmt">Output Format</label>
          <select id="img-fmt" value={format} onChange={(e) => setFormat(e.target.value as typeof format)}>
            <option value="image/webp">WebP (smallest)</option>
            <option value="image/jpeg">JPEG (universal)</option>
            <option value="image/png">PNG (lossless)</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="img-q">Quality: {quality}%</label>
          <input id="img-q" type="range" min={10} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
        </div>
        <div className="field">
          <label htmlFor="img-mw">Max Width (px, 0 = keep)</label>
          <input id="img-mw" type="number" min={0} max={8000} value={maxWidth} onChange={(e) => setMaxWidth(Number(e.target.value))} />
        </div>
        <div className="field">
          <label htmlFor="img-rot">Rotate</label>
          <select id="img-rot" value={rotate} onChange={(e) => setRotate(Number(e.target.value))}>
            <option value={0}>0°</option>
            <option value={90}>90° CW</option>
            <option value={180}>180°</option>
            <option value={270}>270° CW</option>
          </select>
        </div>
      </div>

      {items.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Preview</th><th>File</th><th>Dimensions</th><th>Original</th><th>Converted</th><th>Action</th></tr>
            </thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={i}>
                  <td><img src={it.outUrl ?? it.url} alt="" style={{ width: 48, height: 36, objectFit: 'cover', borderRadius: 6 }} /></td>
                  <td>{it.name}</td>
                  <td>{it.width}×{it.height}</td>
                  <td>{fmtSize(it.origBytes)}</td>
                  <td>{it.outBytes ? fmtSize(it.outBytes) : '—'}</td>
                  <td>
                    {it.outUrl ? (
                      <a className="btn" href={it.outUrl} download={`${it.name.replace(/\.[^.]+$/, '')}.${it.outExt}`}>Download</a>
                    ) : 'Pending'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="status-msg status-ok">{status}</p>
    </>
  );
}
