import { useMemo, useState } from 'react';

const SAMPLE_CSV = `name;role;salary_eur;country
Alice;Audio Engineer;4500,50;Germany
Minh;C++ Developer;3200,00;Vietnam
Kenji;Systems Architect;5100,75;Japan
Sofia;Product Designer;4150,25;Spain`;

function detectDelimiter(text: string): string {
  const first = text.split(/\r?\n/).find((l) => l.trim().length > 0) ?? '';
  let best = ',';
  let max = -1;
  for (const d of [',', ';', '\t', '|']) {
    const c = first.split(d).length - 1;
    if (c > max) {
      max = c;
      best = d;
    }
  }
  return best;
}

function parseCsv(text: string, delim: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') inQ = false;
      else cell += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === delim) {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && text[i + 1] === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

function fixLocale(v: string): string {
  const t = v.trim();
  return /^-?\d+,\d+$/.test(t) ? t.replace(',', '.') : v;
}

function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function CsvTool() {
  const [raw, setRaw] = useState(SAMPLE_CSV);
  const [delimOpt, setDelimOpt] = useState('auto');
  const [fixNum, setFixNum] = useState(true);

  const parsed = useMemo(() => {
    if (!raw.trim()) return { delim: ',', rows: [] as string[][], json: '[]' };
    const delim = delimOpt === 'auto' ? detectDelimiter(raw) : delimOpt;
    let rows = parseCsv(raw, delim);
    if (fixNum) rows = rows.map((r, ri) => (ri === 0 ? r : r.map(fixLocale)));
    const headers = rows[0] ?? [];
    const objs = rows.slice(1).map((r) => {
      const o: Record<string, string | number> = {};
      headers.forEach((h, i) => {
        const v = r[i] ?? '';
        o[h || `col_${i + 1}`] = v !== '' && !Number.isNaN(Number(v)) ? Number(v) : v;
      });
      return o;
    });
    return { delim, rows, json: JSON.stringify(objs, null, 2) };
  }, [raw, delimOpt, fixNum]);

  const headers = parsed.rows[0] ?? [];
  const bodyRows = parsed.rows.slice(1, 101);
  const escXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  return (
    <>
      <div className="toolbar">
        <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
          Open CSV / TSV File
          <input
            type="file"
            accept=".csv,.tsv,.txt"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) setRaw(await f.text());
            }}
          />
        </label>
        <select className="lang-select" aria-label="Delimiter" value={delimOpt} onChange={(e) => setDelimOpt(e.target.value)}>
          <option value="auto">Delimiter: Auto</option>
          <option value=",">Comma (,)</option>
          <option value=";">Semicolon (;)</option>
          <option value="\t">Tab (\t)</option>
          <option value="|">Pipe (|)</option>
        </select>
        <label className="btn" style={{ gap: 6 }}>
          <input type="checkbox" checked={fixNum} onChange={(e) => setFixNum(e.target.checked)} />
          Fix 12,50 → 12.50
        </label>
        <button type="button" className="btn" onClick={() => downloadFile(parsed.json, 'converted.json', 'application/json')}>Download JSON</button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            const xmlRows = parsed.rows
              .map(
                (r) =>
                  `<Row>${r
                    .map((c) => `<Cell><Data ss:Type="${c !== '' && !Number.isNaN(Number(c)) ? 'Number' : 'String'}">${escXml(c)}</Data></Cell>`)
                    .join('')}</Row>`
              )
              .join('');
            const xls = `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Sheet1"><Table>${xmlRows}</Table></Worksheet></Workbook>`;
            downloadFile(xls, 'converted.xls', 'application/vnd.ms-excel');
          }}
        >
          Download Excel (.xls)
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            const csv = parsed.rows
              .map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(','))
              .join('\n');
            downloadFile(csv, 'cleaned.csv', 'text/csv;charset=utf-8');
          }}
        >
          Download Clean CSV
        </button>
      </div>

      <div className="split-2" style={{ marginBottom: 16 }}>
        <div className="field">
          <label htmlFor="csv-in">Input CSV / TSV</label>
          <textarea id="csv-in" className="code-area" style={{ minHeight: 200 }} spellCheck={false} value={raw} onChange={(e) => setRaw(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="csv-json">JSON Output Preview</label>
          <textarea id="csv-json" className="code-area" style={{ minHeight: 200 }} readOnly value={parsed.json} />
        </div>
      </div>

      {headers.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>{headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {bodyRows.map((r, ri) => (
                <tr key={ri}>{headers.map((_, ci) => <td key={ci}>{r[ci] ?? ''}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="status-msg status-ok">
        {headers.length > 0
          ? `Detected delimiter: "${parsed.delim === '\t' ? 'TAB' : parsed.delim}" · ${parsed.rows.length - 1} rows × ${headers.length} columns`
          : ''}
      </p>
    </>
  );
}
