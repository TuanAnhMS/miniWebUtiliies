import { useState } from 'react';
import { degrees, PDFDocument } from 'pdf-lib';

interface PdfItem {
  name: string;
  bytes: Uint8Array;
  pages: number;
}

function downloadPdf(bytes: Uint8Array, name: string) {
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parsePageRange(spec: string, total: number): number[] {
  const out: number[] = [];
  for (const part of spec.split(',').map((s) => s.trim()).filter(Boolean)) {
    const m = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) {
      const a = Math.max(1, Number(m[1]));
      const b = Math.min(total, Number(m[2]));
      for (let i = a; i <= b; i++) out.push(i - 1);
    } else if (/^\d+$/.test(part)) {
      const p = Number(part);
      if (p >= 1 && p <= total) out.push(p - 1);
    }
  }
  return Array.from(new Set(out));
}

export default function PdfTool() {
  const [files, setFiles] = useState<PdfItem[]>([]);
  const [range, setRange] = useState('1-2');
  const [rotDeg, setRotDeg] = useState(90);
  const [status, setStatus] = useState<{ text: string; err?: boolean }>({ text: '' });

  const addFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    try {
      const next: PdfItem[] = [];
      for (const f of Array.from(list)) {
        const buf = new Uint8Array(await f.arrayBuffer());
        const doc = await PDFDocument.load(buf);
        next.push({ name: f.name, bytes: buf, pages: doc.getPageCount() });
      }
      setFiles((prev) => [...prev, ...next]);
      setStatus({ text: `Loaded ${next.length} PDF(s) locally — zero files leave your browser.` });
    } catch (e) {
      setStatus({ text: `PDF load error: ${(e as Error).message}`, err: true });
    }
  };

  const mergeAll = async () => {
    if (files.length < 2) return;
    try {
      const merged = await PDFDocument.create();
      for (const f of files) {
        const src = await PDFDocument.load(f.bytes);
        const copied = await merged.copyPages(src, src.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const out = await merged.save();
      downloadPdf(out, 'merged.pdf');
      setStatus({ text: `Merged ${files.length} PDFs (${merged.getPageCount()} pages total).` });
    } catch (e) {
      setStatus({ text: `Merge error: ${(e as Error).message}`, err: true });
    }
  };

  const extractFirst = async () => {
    if (!files.length) return;
    try {
      const src = await PDFDocument.load(files[0].bytes);
      const indices = parsePageRange(range, src.getPageCount());
      if (!indices.length) {
        setStatus({ text: 'No valid pages in range (example: 1-3, 5).', err: true });
        return;
      }
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(src, indices);
      copied.forEach((p) => outDoc.addPage(p));
      downloadPdf(await outDoc.save(), `extracted_${files[0].name}`);
      setStatus({ text: `Extracted ${indices.length} page(s) from ${files[0].name}.` });
    } catch (e) {
      setStatus({ text: `Extract error: ${(e as Error).message}`, err: true });
    }
  };

  const rotateFirst = async () => {
    if (!files.length) return;
    try {
      const doc = await PDFDocument.load(files[0].bytes);
      doc.getPages().forEach((p) => p.setRotation(degrees((p.getRotation().angle + rotDeg) % 360)));
      downloadPdf(await doc.save(), `rotated_${files[0].name}`);
      setStatus({ text: `Rotated all ${doc.getPageCount()} pages of ${files[0].name} by ${rotDeg}°.` });
    } catch (e) {
      setStatus({ text: `Rotate error: ${(e as Error).message}`, err: true });
    }
  };

  const move = (idx: number, dir: -1 | 1) => {
    setFiles((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  return (
    <>
      <div className="toolbar">
        <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
          Add PDF Files
          <input type="file" accept="application/pdf" multiple hidden onChange={(e) => void addFiles(e.target.files)} />
        </label>
        <button type="button" className="btn btn-primary" disabled={files.length < 2} onClick={() => void mergeAll()}>
          Merge All ({files.length})
        </button>
        <button type="button" className="btn" disabled={!files.length} onClick={() => setFiles([])}>
          Clear
        </button>
      </div>

      <div className="field-grid">
        <div className="field">
          <label htmlFor="pdf-range">Split / Extract Pages (1st PDF)</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input id="pdf-range" style={{ flex: 1 }} value={range} onChange={(e) => setRange(e.target.value)} placeholder="e.g. 1-3, 5" />
            <button type="button" className="btn" disabled={!files.length} onClick={() => void extractFirst()}>Extract</button>
          </div>
        </div>
        <div className="field">
          <label htmlFor="pdf-rot">Rotate Pages (1st PDF)</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <select id="pdf-rot" style={{ flex: 1 }} value={rotDeg} onChange={(e) => setRotDeg(Number(e.target.value))}>
              <option value={90}>90° CW</option>
              <option value={180}>180°</option>
              <option value={270}>270° CW</option>
            </select>
            <button type="button" className="btn" disabled={!files.length} onClick={() => void rotateFirst()}>Rotate</button>
          </div>
        </div>
      </div>

      {files.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>#</th><th>File</th><th>Pages</th><th>Size</th><th>Order</th></tr></thead>
            <tbody>
              {files.map((f, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{f.name}</td>
                  <td>{f.pages}</td>
                  <td>{(f.bytes.length / 1024).toFixed(1)} KB</td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="btn" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                    <button type="button" className="btn" disabled={i === files.length - 1} onClick={() => move(i, 1)}>↓</button>
                    <button type="button" className="btn btn-danger" onClick={() => setFiles((p) => p.filter((_, idx) => idx !== i))}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className={`status-msg ${status.err ? 'status-err' : 'status-ok'}`}>{status.text}</p>
    </>
  );
}
