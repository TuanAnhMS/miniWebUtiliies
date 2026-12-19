import { useMemo, useState } from 'react';

function ipToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const v = Number(p);
    if (v < 0 || v > 255) return null;
    n = (n << 8) | v;
  }
  return n >>> 0;
}

function intToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

function intToBin(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]
    .map((o) => o.toString(2).padStart(8, '0'))
    .join('.');
}

export default function IpTool() {
  const [cidr, setCidr] = useState('192.168.1.251/24');

  const info = useMemo(() => {
    const [ipStr, prefixStr] = cidr.trim().split('/');
    const ip = ipToInt(ipStr ?? '');
    const prefix = Number(prefixStr);
    if (ip === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;
    const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
    const wildcard = (~mask) >>> 0;
    const network = (ip & mask) >>> 0;
    const broadcast = (network | wildcard) >>> 0;
    const total = Math.pow(2, 32 - prefix);
    const usable = prefix >= 31 ? total : Math.max(0, total - 2);
    const first = prefix >= 31 ? network : (network + 1) >>> 0;
    const last = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0;
    return { ip, prefix, mask, wildcard, network, broadcast, total, usable, first, last };
  }, [cidr]);

  return (
    <>
      <div className="toolbar">
        {['192.168.1.251/24', '10.0.0.1/16', '172.16.42.10/20', '192.168.100.5/28'].map((p) => (
          <button key={p} type="button" className="btn" onClick={() => setCidr(p)}>{p}</button>
        ))}
      </div>

      <div className="field" style={{ marginBottom: 16 }}>
        <label htmlFor="ip-in">IPv4 Address / CIDR</label>
        <input id="ip-in" value={cidr} onChange={(e) => setCidr(e.target.value)} style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 700 }} />
      </div>

      {info ? (
        <>
          <div className="stat-row">
            <div className="stat-card"><div className="stat-label">Network</div><div className="stat-val" style={{ fontSize: 18 }}>{intToIp(info.network)}/{info.prefix}</div></div>
            <div className="stat-card"><div className="stat-label">Subnet Mask</div><div className="stat-val" style={{ fontSize: 18 }}>{intToIp(info.mask)}</div></div>
            <div className="stat-card"><div className="stat-label">Broadcast</div><div className="stat-val" style={{ fontSize: 18 }}>{intToIp(info.broadcast)}</div></div>
            <div className="stat-card"><div className="stat-label">Usable Hosts</div><div className="stat-val" style={{ fontSize: 18 }}>{info.usable.toLocaleString()}</div></div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <tbody>
                <tr><th>First Usable Host</th><td><code>{intToIp(info.first)}</code></td></tr>
                <tr><th>Last Usable Host</th><td><code>{intToIp(info.last)}</code></td></tr>
                <tr><th>Wildcard Mask</th><td><code>{intToIp(info.wildcard)}</code></td></tr>
                <tr><th>Total Addresses</th><td><code>{info.total.toLocaleString()}</code></td></tr>
                <tr><th>IP Binary</th><td><code>{intToBin(info.ip)}</code></td></tr>
                <tr><th>Mask Binary</th><td><code>{intToBin(info.mask)}</code></td></tr>
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="status-msg status-err">Enter a valid IPv4 CIDR like 192.168.1.1/24</p>
      )}
    </>
  );
}
