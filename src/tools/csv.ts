// CSV & Excel Converter — Auto-detect delimiter, European decimal fixer, table preview, JSON/CSV/Excel export.
import type { CleanupFn } from './mic';

const SAMPLE_CSV = `name;role;salary_eur;country
Alice;Audio Engineer;4500,50;Germany
Minh;C++ Developer;3200,00;Vietnam
Kenji;Systems Architect;5100,75;Japan
Sofia;Product Designer;4150,25;Spain`;

function detectDelimiter(text: string): string {
  const firstLine = text.split(/\r?\n/).find((l) => l.trim().length > 0) ?? '';
  const candidates = [',', ';', '\t', '|'];
  let best = ',';
  let bestCount = -1;
  for (const d of candidates) {
    const c = firstLine.split(d).length - 1;
    if (c > bestCount) {
      bestCount = c;
      best = d;
    }
  }
  return best;
}

function parseCsv(text: string, delim: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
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
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

function fixLocaleNumber(v: string): string {
  const t = v.trim();
  if (/^-?\d+,\d+$/.test(t)) return t.replace(',', '.');
  return v;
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

export function mount(root: HTMLElement): CleanupFn {
  root.innerHTML = `
    <div class="toolbar">
      <label class="btn btn-primary" for="csv-file" style="cursor:pointer">Open CSV / TSV File</label>
      <input type="file" id="csv-file" accept=".csv,.tsv,.txt" hidden />
      <select id="csv-delim" class="lang-select" aria-label="Delimiter">
        <option value="auto" selected>Delimiter: Auto</option>
        <option value=",">Comma (,)</option>
        <option value=";">Semicolon (;)</option>
        <option value="\t">Tab (\\t)</option>
        <option value="|">Pipe (|)</option>
      </select>
      <label class="btn" style="gap:6px"><input type="checkbox" id="csv-locale" checked /> Fix 12,50 → 12.50</label>
      <button type="button" class="btn" id="csv-dl-json">Download JSON</button>
      <button type="button" class="btn" id="csv-dl-xls">Download Excel (.xls)</button>
      <button type="button" class="btn" id="csv-dl-csv">Download Clean CSV</button>
    </div>

    <div class="split-2" style="margin-bottom:16px">
      <div class="field">
        <label for="csv-in">Input CSV / TSV</label>
        <textarea id="csv-in" class="code-area" style="min-height:200px" spellcheck="false"></textarea>
      </div>
      <div class="field">
        <label for="csv-json">JSON Output Preview</label>
        <textarea id="csv-json" class="code-area" style="min-height:200px" readonly></textarea>
      </div>
    </div>

    <div class="table-wrap" id="csv-table-wrap"></div>
    <p class="status-msg" id="csv-status"></p>
  `;

  const fileIn = root.querySelector('#csv-file') as HTMLInputElement;
  const delimSel = root.querySelector('#csv-delim') as HTMLSelectElement;
  const localeChk = root.querySelector('#csv-locale') as HTMLInputElement;
  const csvIn = root.querySelector('#csv-in') as HTMLTextAreaElement;
  const jsonOut = root.querySelector('#csv-json') as HTMLTextAreaElement;
  const tableWrap = root.querySelector('#csv-table-wrap') as HTMLElement;
  const statusEl = root.querySelector('#csv-status') as HTMLElement;

  let currentRows: string[][] = [];
  csvIn.value = SAMPLE_CSV;

  const escHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const update = () => {
    const raw = csvIn.value;
    if (!raw.trim()) {
      currentRows = [];
      jsonOut.value = '[]';
      tableWrap.innerHTML = '';
      statusEl.textContent = '';
      return;
    }
    const delim = delimSel.value === 'auto' ? detectDelimiter(raw) : delimSel.value;
    let rows = parseCsv(raw, delim);
    if (localeChk.checked) {
      rows = rows.map((r, ri) => (ri === 0 ? r : r.map(fixLocaleNumber)));
    }
    currentRows = rows;
    if (!rows.length) return;

    const headers = rows[0];
    const objs = rows.slice(1).map((r) => {
      const obj: Record<string, string | number> = {};
      headers.forEach((h, i) => {
        const v = r[i] ?? '';
        obj[h || `col_${i + 1}`] = v !== '' && !Number.isNaN(Number(v)) ? Number(v) : v;
      });
      return obj;
    });
    jsonOut.value = JSON.stringify(objs, null, 2);

    const previewRows = rows.slice(1, 101);
    tableWrap.innerHTML = `<table class="data-table">
      <thead><tr>${headers.map((h) => `<th>${escHtml(h)}</th>`).join('')}</tr></thead>
      <tbody>${previewRows.map((r) => `<tr>${headers.map((_, i) => `<td>${escHtml(r[i] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`;

    const dLabel = delim === '\t' ? 'TAB' : delim;
    statusEl.textContent = `Detected delimiter: "${dLabel}" · ${rows.length - 1} rows × ${headers.length} columns${rows.length > 101 ? ' (showing first 100 rows)' : ''}`;
    statusEl.className = 'status-msg status-ok';
  };

  csvIn.addEventListener('input', update);
  delimSel.addEventListener('change', update);
  localeChk.addEventListener('change', update);

  fileIn.addEventListener('change', async () => {
    const f = fileIn.files?.[0];
    if (!f) return;
    csvIn.value = await f.text();
    update();
  });

  root.querySelector('#csv-dl-json')!.addEventListener('click', () => {
    downloadFile(jsonOut.value, 'converted.json', 'application/json');
  });

  root.querySelector('#csv-dl-csv')!.addEventListener('click', () => {
    const csv = currentRows
      .map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(','))
      .join('\n');
    downloadFile(csv, 'cleaned.csv', 'text/csv;charset=utf-8');
  });

  root.querySelector('#csv-dl-xls')!.addEventListener('click', () => {
    const xmlRows = currentRows
      .map(
        (r) =>
          `<Row>${r
            .map((c) => {
              const isNum = c !== '' && !Number.isNaN(Number(c));
              return `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${escHtml(c)}</Data></Cell>`;
            })
            .join('')}</Row>`
      )
      .join('');
    const xls = `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Worksheet ss:Name="Sheet1"><Table>${xmlRows}</Table></Worksheet></Workbook>`;
    downloadFile(xls, 'converted.xls', 'application/vnd.ms-excel');
  });

  update();
  return () => {};
}
