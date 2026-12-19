import { useMemo, useState } from 'react';

const PRESETS = [
  { label: 'Every 5 min', expr: '*/5 * * * *' },
  { label: 'Hourly', expr: '0 * * * *' },
  { label: 'Daily 02:30', expr: '30 2 * * *' },
  { label: 'Weekdays 09:00', expr: '0 9 * * 1-5' },
  { label: 'Monthly 1st', expr: '0 0 1 * *' },
];

function matchField(expr: string, val: number, min: number, max: number): boolean {
  if (expr === '*') return true;
  return expr.split(',').some((part) => {
    const [base, stepStr] = part.split('/');
    const step = stepStr ? Number(stepStr) : 1;
    if (!Number.isInteger(step) || step <= 0) return false;
    if (base === '*') return (val - min) % step === 0;
    const range = base.split('-');
    if (range.length === 2) {
      const a = Number(range[0]);
      const b = Number(range[1]);
      return val >= a && val <= b && (val - a) % step === 0;
    }
    const n = Number(base);
    return n >= min && n <= max && val === n;
  });
}

function nextRuns(expr: string, count = 10): Date[] {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) return [];
  const [minE, hrE, domE, monE, dowE] = parts;
  const out: Date[] = [];
  const cur = new Date();
  cur.setSeconds(0, 0);
  cur.setMinutes(cur.getMinutes() + 1);
  for (let i = 0; i < 525600 && out.length < count; i++) {
    if (
      matchField(minE, cur.getMinutes(), 0, 59) &&
      matchField(hrE, cur.getHours(), 0, 23) &&
      matchField(domE, cur.getDate(), 1, 31) &&
      matchField(monE, cur.getMonth() + 1, 1, 12) &&
      matchField(dowE, cur.getDay(), 0, 6)
    ) {
      out.push(new Date(cur));
    }
    cur.setMinutes(cur.getMinutes() + 1);
  }
  return out;
}

export default function CronTool() {
  const [expr, setExpr] = useState('*/15 * * * *');
  const runs = useMemo(() => nextRuns(expr, 10), [expr]);
  const parts = expr.trim().split(/\s+/);
  const valid = parts.length === 5 && runs.length > 0;

  return (
    <>
      <div className="toolbar">
        {PRESETS.map((p) => (
          <button key={p.label} type="button" className={`btn ${expr === p.expr ? 'active' : ''}`} onClick={() => setExpr(p.expr)}>
            {p.label}
          </button>
        ))}
      </div>

      <div className="field" style={{ marginBottom: 14 }}>
        <label htmlFor="cron-in">Cron Expression (minute hour day-of-month month day-of-week)</label>
        <input id="cron-in" value={expr} onChange={(e) => setExpr(e.target.value)} style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 700 }} />
      </div>

      <div className="stat-row">
        {['Minute (0-59)', 'Hour (0-23)', 'Day (1-31)', 'Month (1-12)', 'Weekday (0-6)'].map((lbl, i) => (
          <div key={lbl} className="stat-card">
            <div className="stat-label">{lbl}</div>
            <div className="stat-val">{parts[i] ?? '?'}</div>
          </div>
        ))}
      </div>

      {valid ? (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>#</th><th>Next Run (Local Time)</th><th>Next Run (UTC)</th></tr></thead>
            <tbody>
              {runs.map((d, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td><code>{d.toLocaleString()}</code></td>
                  <td><code>{d.toISOString()}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="status-msg status-err">Enter a valid 5-field cron expression (e.g. 0 9 * * 1-5).</p>
      )}
    </>
  );
}
