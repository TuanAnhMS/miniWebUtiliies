import { useEffect, useState } from 'react';

const ZONES = ['UTC', 'Asia/Ho_Chi_Minh', 'Asia/Tokyo', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Berlin', 'Australia/Sydney'];

function fmtZone(ms: number, tz: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date(ms));
  } catch {
    return '—';
  }
}

export default function TimeTool() {
  const [now, setNow] = useState(() => Date.now());
  const [epochInput, setEpochInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [isoInput, setIsoInput] = useState(() => new Date().toISOString());
  const [dateA, setDateA] = useState(() => new Date().toISOString().slice(0, 10));
  const [dateB, setDateB] = useState(() => new Date(Date.now() + 86400000 * 30).toISOString().slice(0, 10));

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const parsedMs = (() => {
    const n = Number(epochInput.trim());
    if (!Number.isFinite(n)) return NaN;
    return Math.abs(n) > 1e11 ? n : n * 1000;
  })();

  const isoMs = Date.parse(isoInput);
  const diffDays = Math.round((Date.parse(dateB) - Date.parse(dateA)) / 86400000);

  return (
    <>
      <div className="stat-row">
        <div className="stat-card"><div className="stat-label">Now (Unix Seconds)</div><div className="stat-val">{Math.floor(now / 1000)}</div></div>
        <div className="stat-card"><div className="stat-label">Now (Milliseconds)</div><div className="stat-val">{now}</div></div>
        <div className="stat-card"><div className="stat-label">Now (UTC ISO 8601)</div><div className="stat-val" style={{ fontSize: 15 }}>{new Date(now).toISOString()}</div></div>
      </div>

      <div className="field-grid">
        <div className="field">
          <label htmlFor="t-ep">Unix Timestamp (s or ms) → Date</label>
          <input id="t-ep" value={epochInput} onChange={(e) => setEpochInput(e.target.value)} />
          <p className="status-msg status-ok">{Number.isFinite(parsedMs) ? `UTC: ${new Date(parsedMs).toISOString()} · Local: ${new Date(parsedMs).toLocaleString()}` : 'Invalid timestamp'}</p>
        </div>
        <div className="field">
          <label htmlFor="t-iso">ISO 8601 / Date String → Unix</label>
          <input id="t-iso" value={isoInput} onChange={(e) => setIsoInput(e.target.value)} />
          <p className="status-msg status-ok">{Number.isFinite(isoMs) ? `Seconds: ${Math.floor(isoMs / 1000)} · ms: ${isoMs}` : 'Invalid date'}</p>
        </div>
      </div>

      <div className="field-grid">
        <div className="field"><label htmlFor="t-a">Date A</label><input id="t-a" type="date" value={dateA} onChange={(e) => setDateA(e.target.value)} /></div>
        <div className="field"><label htmlFor="t-b">Date B</label><input id="t-b" type="date" value={dateB} onChange={(e) => setDateB(e.target.value)} /></div>
        <div className="stat-card">
          <div className="stat-label">Difference</div>
          <div className="stat-val">{Number.isFinite(diffDays) ? `${diffDays} days` : '—'}</div>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Timezone</th><th>Live Clock</th><th>Converted Timestamp</th></tr></thead>
          <tbody>
            {ZONES.map((z) => (
              <tr key={z}>
                <td><code>{z}</code></td>
                <td>{fmtZone(now, z)}</td>
                <td>{Number.isFinite(parsedMs) ? fmtZone(parsedMs, z) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
