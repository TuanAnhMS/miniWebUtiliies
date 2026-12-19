import { useMemo, useState } from 'react';

export default function UnitTool() {
  const [bytesVal, setBytesVal] = useState(1);
  const [bytesUnit, setBytesUnit] = useState<'MB' | 'GB' | 'MiB' | 'GiB' | 'KB'>('GB');
  const [mbps, setMbps] = useState(100);
  const [celsius, setCelsius] = useState(50);

  const data = useMemo(() => {
    const mult: Record<string, number> = { KB: 1e3, MB: 1e6, GB: 1e9, MiB: 1024 ** 2, GiB: 1024 ** 3 };
    const b = bytesVal * mult[bytesUnit];
    const sec = mbps > 0 ? (b * 8) / (mbps * 1e6) : 0;
    const fmtTime = sec < 60 ? `${sec.toFixed(1)}s` : sec < 3600 ? `${(sec / 60).toFixed(1)} min` : `${(sec / 3600).toFixed(2)} hr`;
    return {
      bytes: b.toLocaleString(),
      mb: (b / 1e6).toFixed(2),
      mib: (b / 1024 ** 2).toFixed(2),
      gb: (b / 1e9).toFixed(4),
      gib: (b / 1024 ** 3).toFixed(4),
      transfer: fmtTime,
    };
  }, [bytesVal, bytesUnit, mbps]);

  return (
    <>
      <div className="field-grid">
        <div className="field"><label>Data Size</label><input type="number" min={0} step="any" value={bytesVal} onChange={(e) => setBytesVal(Number(e.target.value))} /></div>
        <div className="field">
          <label>Unit</label>
          <select value={bytesUnit} onChange={(e) => setBytesUnit(e.target.value as typeof bytesUnit)}>
            <option value="KB">KB (10³)</option>
            <option value="MB">MB (10⁶)</option>
            <option value="MiB">MiB (2²⁰)</option>
            <option value="GB">GB (10⁹)</option>
            <option value="GiB">GiB (2³⁰)</option>
          </select>
        </div>
        <div className="field"><label>Network Speed (Mbps)</label><input type="number" min={1} value={mbps} onChange={(e) => setMbps(Number(e.target.value))} /></div>
        <div className="stat-card"><div className="stat-label">Estimated Transfer Time</div><div className="stat-val">{data.transfer}</div></div>
      </div>

      <div className="stat-row">
        <div className="stat-card"><div className="stat-label">MB (Decimal)</div><div className="stat-val" style={{ fontSize: 18 }}>{data.mb}</div></div>
        <div className="stat-card"><div className="stat-label">MiB (Binary)</div><div className="stat-val" style={{ fontSize: 18 }}>{data.mib}</div></div>
        <div className="stat-card"><div className="stat-label">GB (Decimal)</div><div className="stat-val" style={{ fontSize: 18 }}>{data.gb}</div></div>
        <div className="stat-card"><div className="stat-label">GiB (Binary)</div><div className="stat-val" style={{ fontSize: 18 }}>{data.gib}</div></div>
      </div>

      <div className="field-grid" style={{ marginTop: 18 }}>
        <div className="field"><label>Temperature (°C)</label><input type="number" value={celsius} onChange={(e) => setCelsius(Number(e.target.value))} /></div>
        <div className="stat-card"><div className="stat-label">Fahrenheit</div><div className="stat-val">{((celsius * 9) / 5 + 32).toFixed(1)} °F</div></div>
        <div className="stat-card"><div className="stat-label">Kelvin</div><div className="stat-val">{(celsius + 273.15).toFixed(2)} K</div></div>
      </div>
    </>
  );
}
