import { useMemo, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';

function downloadBytes(bytes: Uint8Array, name: string, mime = 'application/pdf') {
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
}

function Img2PdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);

  const build = async () => {
    if (!files.length) return;
    setBusy(true);
    try {
      const pdf = await PDFDocument.create();
      for (const f of files) {
        const bytes = await f.arrayBuffer();
        const img = f.type.includes('png') ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
        const page = pdf.addPage([img.width, img.height]);
        page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
      }
      downloadBytes(await pdf.save(), 'images.pdf');
    } finally { setBusy(false); }
  };

  return (
    <>
      <div className="toolbar">
        <input type="file" accept="image/png,image/jpeg" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
        <button className="btn btn-primary" disabled={!files.length || busy} onClick={build}>{busy ? 'Building...' : `Combine ${files.length} Image(s) → PDF`}</button>
      </div>
      {files.length > 0 && <p className="status-msg">{files.map((f) => f.name).join(', ')}</p>}
    </>
  );
}

function Pdf2ImgTool() {
  const [info, setInfo] = useState<{ pages: number; sizes: string[] } | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pageNum, setPageNum] = useState(1);

  const onFile = async (f?: File) => {
    if (!f) return;
    setFile(f);
    const pdf = await PDFDocument.load(await f.arrayBuffer());
    setInfo({ pages: pdf.getPageCount(), sizes: pdf.getPages().map((p, i) => `Page ${i + 1}: ${Math.round(p.getWidth())}×${Math.round(p.getHeight())} pt`) });
  };

  const extractSingle = async () => {
    if (!file) return;
    const src = await PDFDocument.load(await file.arrayBuffer());
    const dst = await PDFDocument.create();
    const [copied] = await dst.copyPages(src, [Math.max(0, Math.min(src.getPageCount() - 1, pageNum - 1))]);
    dst.addPage(copied);
    downloadBytes(await dst.save(), `page-${pageNum}.pdf`);
  };

  return (
    <>
      <div className="toolbar">
        <input type="file" accept="application/pdf" onChange={(e) => onFile(e.target.files?.[0])} />
        {info && (
          <>
            <input className="input" type="number" min={1} max={info.pages} value={pageNum} onChange={(e) => setPageNum(Number(e.target.value))} style={{ width: 90 }} />
            <button className="btn btn-primary" onClick={extractSingle}>Extract Page #{pageNum}</button>
          </>
        )}
      </div>
      {info && (
        <div className="stat-card" style={{ marginTop: 12 }}>
          <strong>{info.pages} page(s) detected</strong>
          <div className="toolbar" style={{ marginTop: 8 }}>{info.sizes.map((s, i) => <span key={i} className="slug-pill">{s}</span>)}</div>
        </div>
      )}
    </>
  );
}

function PdfSignTool() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawing.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const ctx = canvasRef.current.getContext('2d')!;
    ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = '#0f172a';
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const clear = () => {
    const c = canvasRef.current;
    c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
  };

  const stamp = async () => {
    if (!pdfFile || !canvasRef.current) return;
    const pdf = await PDFDocument.load(await pdfFile.arrayBuffer());
    const pngBytes = await (await fetch(canvasRef.current.toDataURL('image/png'))).arrayBuffer();
    const sig = await pdf.embedPng(pngBytes);
    const page = pdf.getPages()[pdf.getPageCount() - 1];
    page.drawImage(sig, { x: page.getWidth() - 190, y: 36, width: 160, height: 64 });
    downloadBytes(await pdf.save(), `signed-${pdfFile.name}`);
  };

  return (
    <>
      <div className="toolbar">
        <input type="file" accept="application/pdf" onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)} />
        <button className="btn" onClick={clear}>Clear Pad</button>
        <button className="btn btn-primary" disabled={!pdfFile} onClick={stamp}>Stamp on Last Page & Download</button>
      </div>
      <canvas
        ref={canvasRef}
        width={420}
        height={150}
        onMouseDown={(e) => {
          drawing.current = true;
          const rect = e.currentTarget.getBoundingClientRect();
          const ctx = e.currentTarget.getContext('2d')!;
          ctx.beginPath(); ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
        }}
        onMouseMove={draw}
        onMouseUp={() => { drawing.current = false; }}
        onMouseLeave={() => { drawing.current = false; }}
        style={{ marginTop: 12, background: '#fff', border: '1px dashed var(--border)', borderRadius: 10, cursor: 'crosshair' }}
      />
    </>
  );
}

function PdfWmTool() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('CONFIDENTIAL');
  const [pageNums, setPageNums] = useState(true);

  const apply = async () => {
    if (!file) return;
    const pdf = await PDFDocument.load(await file.arrayBuffer());
    const font = await pdf.embedFont(StandardFonts.HelveticaBold);
    const pages = pdf.getPages();
    pages.forEach((p, idx) => {
      const { width, height } = p.getSize();
      if (text) {
        p.drawText(text, { x: width * 0.2, y: height * 0.45, size: 42, font, color: rgb(0.55, 0.58, 0.65), opacity: 0.28, rotate: degrees(35) });
      }
      if (pageNums) {
        p.drawText(`${idx + 1} / ${pages.length}`, { x: width - 64, y: 20, size: 10, font, color: rgb(0.35, 0.4, 0.48) });
      }
    });
    downloadBytes(await pdf.save(), `watermarked-${file.name}`);
  };

  return (
    <div className="toolbar">
      <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Watermark text" />
      <label><input type="checkbox" checked={pageNums} onChange={(e) => setPageNums(e.target.checked)} /> Add Page Numbers</label>
      <button className="btn btn-primary" disabled={!file} onClick={apply}>Apply & Download PDF</button>
    </div>
  );
}

function PdfMetaTool() {
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState({ title: '', author: '', subject: '', producer: '' });

  const load = async (f?: File) => {
    if (!f) return;
    setFile(f);
    const pdf = await PDFDocument.load(await f.arrayBuffer());
    setMeta({
      title: pdf.getTitle() ?? '',
      author: pdf.getAuthor() ?? '',
      subject: pdf.getSubject() ?? '',
      producer: pdf.getProducer() ?? '',
    });
  };

  const scrub = async () => {
    if (!file) return;
    const pdf = await PDFDocument.load(await file.arrayBuffer());
    pdf.setTitle(''); pdf.setAuthor(''); pdf.setSubject(''); pdf.setKeywords([]); pdf.setCreator(''); pdf.setProducer('');
    downloadBytes(await pdf.save(), `clean-${file.name}`);
  };

  return (
    <>
      <div className="toolbar">
        <input type="file" accept="application/pdf" onChange={(e) => load(e.target.files?.[0])} />
        {file && <button className="btn btn-primary" onClick={scrub}>Scrub All Metadata & Download</button>}
      </div>
      {file && (
        <div className="stat-row" style={{ marginTop: 12 }}>
          <div className="stat-card"><div className="stat-label">Title</div><div>{meta.title || '(empty)'}</div></div>
          <div className="stat-card"><div className="stat-label">Author</div><div>{meta.author || '(empty)'}</div></div>
          <div className="stat-card"><div className="stat-label">Subject</div><div>{meta.subject || '(empty)'}</div></div>
          <div className="stat-card"><div className="stat-label">Producer</div><div>{meta.producer || '(empty)'}</div></div>
        </div>
      )}
    </>
  );
}

function InvoiceTool() {
  const [from, setFrom] = useState('Your Studio LLC');
  const [to, setTo] = useState('Acme Client Inc.');
  const [currency, setCurrency] = useState('$');
  const [tax, setTax] = useState(10);
  const [items, setItems] = useState([{ desc: 'Web Engineering Services', qty: 10, price: 65 }]);
  const sub = items.reduce((s, i) => s + i.qty * i.price, 0);
  const total = sub * (1 + tax / 100);

  return (
    <>
      <div className="toolbar">
        <input className="input" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="From" />
        <input className="input" value={to} onChange={(e) => setTo(e.target.value)} placeholder="Bill To" />
        <input className="input" style={{ width: 64 }} value={currency} onChange={(e) => setCurrency(e.target.value)} />
        <label>Tax % <input className="input" style={{ width: 70 }} type="number" value={tax} onChange={(e) => setTax(Number(e.target.value))} /></label>
        <button className="btn" onClick={() => setItems([...items, { desc: 'New Line Item', qty: 1, price: 50 }])}>+ Add Row</button>
        <button className="btn btn-primary" onClick={() => window.print()}>Print / Save PDF</button>
      </div>
      <div className="stat-card" style={{ marginTop: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
          <div><strong>FROM:</strong> {from}</div>
          <div><strong>BILL TO:</strong> {to}</div>
        </div>
        {items.map((it, idx) => (
          <div key={idx} className="toolbar" style={{ marginBottom: 6 }}>
            <input className="input" style={{ flex: 2 }} value={it.desc} onChange={(e) => { const n = [...items]; n[idx].desc = e.target.value; setItems(n); }} />
            <input className="input" style={{ width: 70 }} type="number" value={it.qty} onChange={(e) => { const n = [...items]; n[idx].qty = Number(e.target.value); setItems(n); }} />
            <input className="input" style={{ width: 100 }} type="number" value={it.price} onChange={(e) => { const n = [...items]; n[idx].price = Number(e.target.value); setItems(n); }} />
            <strong>{currency}{(it.qty * it.price).toFixed(2)}</strong>
          </div>
        ))}
        <div style={{ textAlign: 'right', marginTop: 12, fontSize: 18 }}>
          Subtotal: {currency}{sub.toFixed(2)} · Tax ({tax}%): {currency}{(sub * tax / 100).toFixed(2)} · <strong>Total: {currency}{total.toFixed(2)}</strong>
        </div>
      </div>
    </>
  );
}

function CvTool() {
  const [name, setName] = useState('Alex Nguyen');
  const [role, setRole] = useState('Senior Full-Stack Engineer');
  const [summary, setSummary] = useState('8+ years shipping fast, privacy-first web apps and distributed systems.');
  const [skills, setSkills] = useState('TypeScript, React, Rust, Linux, Docker, PostgreSQL');

  return (
    <div className="split">
      <div className="stat-card">
        <input className="input" style={{ width: '100%', marginBottom: 8 }} value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" />
        <input className="input" style={{ width: '100%', marginBottom: 8 }} value={role} onChange={(e) => setRole(e.target.value)} placeholder="Headline Role" />
        <textarea className="code-area" style={{ minHeight: 90, marginBottom: 8 }} value={summary} onChange={(e) => setSummary(e.target.value)} />
        <input className="input" style={{ width: '100%', marginBottom: 10 }} value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Skills (comma-separated)" />
        <button className="btn btn-primary" onClick={() => window.print()}>Print / Save as ATS PDF</button>
      </div>
      <div className="stat-card" style={{ background: '#fff', color: '#0f172a' }}>
        <h2 style={{ margin: 0 }}>{name}</h2>
        <div style={{ color: '#0284c7', fontWeight: 600, marginBottom: 10 }}>{role}</div>
        <p style={{ margin: '0 0 12px' }}>{summary}</p>
        <strong>Core Skills</strong>
        <div className="toolbar" style={{ marginTop: 6 }}>
          {skills.split(',').map((s) => s.trim()).filter(Boolean).map((s, i) => <span key={i} className="slug-pill">{s}</span>)}
        </div>
      </div>
    </div>
  );
}

function MdTableTool() {
  const [rows, setRows] = useState([['Tool', 'Speed', 'Privacy'], ['MiniWeb', 'Instant', '100% Local'], ['CloudApp', 'Slow', 'Uploads']]);
  const md = useMemo(() => {
    const head = `| ${rows[0].join(' | ')} |`;
    const sep = `| ${rows[0].map(() => '---').join(' | ')} |`;
    const body = rows.slice(1).map((r) => `| ${r.join(' | ')} |`).join('\n');
    return `${head}\n${sep}\n${body}`;
  }, [rows]);

  return (
    <>
      <div className="toolbar">
        <button className="btn" onClick={() => setRows([...rows, rows[0].map(() => 'Cell')])}>+ Row</button>
        <button className="btn" onClick={() => setRows(rows.map((r, i) => [...r, i === 0 ? 'Col' : 'Val']))}>+ Column</button>
        <button className="btn btn-primary" onClick={() => navigator.clipboard?.writeText(md)}>Copy Markdown</button>
      </div>
      <div style={{ overflowX: 'auto', marginTop: 10 }}>
        {rows.map((r, ri) => (
          <div key={ri} style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
            {r.map((c, ci) => (
              <input key={ci} className="input" style={{ flex: 1, fontWeight: ri === 0 ? 700 : 400 }} value={c} onChange={(e) => {
                const n = rows.map((x) => [...x]); n[ri][ci] = e.target.value; setRows(n);
              }} />
            ))}
          </div>
        ))}
      </div>
      <pre className="stat-card" style={{ marginTop: 10, fontSize: 12 }}>{md}</pre>
    </>
  );
}

function DiffCsvTool() {
  const [a, setA] = useState('id,name,price\n1,Coffee,4\n2,Tea,3\n3,Cake,6');
  const [b, setB] = useState('id,name,price\n1,Coffee,5\n2,Tea,3\n4,Juice,4');

  const diff = useMemo(() => {
    const parse = (t: string) => t.trim().split('\n').slice(1).map((l) => l.split(','));
    const mapA = new Map(parse(a).map((r) => [r[0], r.join(',')]));
    const mapB = new Map(parse(b).map((r) => [r[0], r.join(',')]));
    const added: string[] = []; const removed: string[] = []; const changed: string[] = [];
    for (const [k, v] of mapB) {
      if (!mapA.has(k)) added.push(`+ ${v}`);
      else if (mapA.get(k) !== v) changed.push(`~ ${mapA.get(k)}  →  ${v}`);
    }
    for (const [k, v] of mapA) if (!mapB.has(k)) removed.push(`- ${v}`);
    return { added, removed, changed };
  }, [a, b]);

  return (
    <>
      <div className="split">
        <textarea className="code-area" value={a} onChange={(e) => setA(e.target.value)} />
        <textarea className="code-area" value={b} onChange={(e) => setB(e.target.value)} />
      </div>
      <div className="stat-card" style={{ marginTop: 12, fontFamily: 'monospace', fontSize: 13 }}>
        {diff.added.map((l, i) => <div key={`a${i}`} style={{ color: '#15803d' }}>{l}</div>)}
        {diff.changed.map((l, i) => <div key={`c${i}`} style={{ color: '#b45309' }}>{l}</div>)}
        {diff.removed.map((l, i) => <div key={`r${i}`} style={{ color: '#b91c1c' }}>{l}</div>)}
        {!diff.added.length && !diff.changed.length && !diff.removed.length && <div>No differences found.</div>}
      </div>
    </>
  );
}

// Pure-JS STORE ZIP creator (zero external deps)
function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c ^= bytes[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buildStoreZip(entries: { name: string; data: Uint8Array }[]): Uint8Array {
  const enc = new TextEncoder();
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;
  for (const e of entries) {
    const nameB = enc.encode(e.name);
    const crc = crc32(e.data);
    const lh = new Uint8Array(30 + nameB.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint32(14, crc, true);
    lv.setUint32(18, e.data.length, true); lv.setUint32(22, e.data.length, true); lv.setUint16(26, nameB.length, true);
    lh.set(nameB, 30);
    locals.push(lh, e.data);

    const ch = new Uint8Array(46 + nameB.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
    cv.setUint32(16, crc, true); cv.setUint32(20, e.data.length, true); cv.setUint32(24, e.data.length, true);
    cv.setUint16(28, nameB.length, true); cv.setUint32(42, offset, true);
    ch.set(nameB, 46);
    centrals.push(ch);
    offset += lh.length + e.data.length;
  }
  const cdSize = centrals.reduce((s, a) => s + a.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, entries.length, true); ev.setUint16(10, entries.length, true);
  ev.setUint32(12, cdSize, true); ev.setUint32(16, offset, true);
  const out = new Uint8Array(offset + cdSize + 22);
  let p = 0;
  for (const a of [...locals, ...centrals, eocd]) { out.set(a, p); p += a.length; }
  return out;
}

function ZipTool() {
  const [files, setFiles] = useState<File[]>([]);
  const makeZip = async () => {
    const entries = await Promise.all(files.map(async (f) => ({ name: f.name, data: new Uint8Array(await f.arrayBuffer()) })));
    downloadBytes(buildStoreZip(entries), 'bundle.zip', 'application/zip');
  };
  return (
    <>
      <div className="toolbar">
        <input type="file" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
        <button className="btn btn-primary" disabled={!files.length} onClick={makeZip}>Create & Download ZIP ({files.length} files)</button>
      </div>
      {files.length > 0 && (
        <div className="stat-card" style={{ marginTop: 12 }}>
          {files.map((f, i) => <div key={i}>{f.name} — {(f.size / 1024).toFixed(1)} KB</div>)}
        </div>
      )}
    </>
  );
}

export default function OfficePack({ slug }: { slug: string }) {
  switch (slug) {
    case 'img2pdf': return <Img2PdfTool />;
    case 'pdf2img': return <Pdf2ImgTool />;
    case 'pdfsign': return <PdfSignTool />;
    case 'pdfwm': return <PdfWmTool />;
    case 'pdfmeta': return <PdfMetaTool />;
    case 'invoice': return <InvoiceTool />;
    case 'cv': return <CvTool />;
    case 'mdtable': return <MdTableTool />;
    case 'diffcsv': return <DiffCsvTool />;
    case 'zip': return <ZipTool />;
    default: return <p className="status-msg">Tool not found.</p>;
  }
}
