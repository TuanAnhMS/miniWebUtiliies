import { useEffect, useMemo, useState } from 'react';

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6Ik1pbmlXZWJVdGlsaXRpZXMiLCJyb2xlIjoiZGV2ZWxvcGVyIiwiaWF0IjoxNzM0NTY3ODkwfQ.signature_placeholder';

function b64UrlDecode(str: string): string {
  const pad = str.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(pad.padEnd(pad.length + ((4 - (pad.length % 4)) % 4), '='));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export default function JwtTool() {
  const [tab, setTab] = useState<'jwt' | 'encode' | 'hash' | 'uuid'>('jwt');
  const [jwt, setJwt] = useState(SAMPLE_JWT);
  const [plain, setPlain] = useState('Hello MiniWebUtilities! 100% Local.');
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [uuids, setUuids] = useState<string[]>(() => Array.from({ length: 5 }, () => crypto.randomUUID()));

  const decodedJwt = useMemo(() => {
    const parts = jwt.trim().split('.');
    if (parts.length < 2) return { err: 'JWT must have at least header.payload' };
    try {
      const header = JSON.stringify(JSON.parse(b64UrlDecode(parts[0])), null, 2);
      const payloadObj = JSON.parse(b64UrlDecode(parts[1]));
      const payload = JSON.stringify(payloadObj, null, 2);
      const exp = typeof payloadObj.exp === 'number' ? new Date(payloadObj.exp * 1000).toISOString() : null;
      return { err: '', header, payload, exp };
    } catch (e) {
      return { err: `Invalid JWT: ${(e as Error).message}` };
    }
  }, [jwt]);

  useEffect(() => {
    if (tab !== 'hash') return;
    let alive = true;
    const data = new TextEncoder().encode(plain);
    const algos = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];
    Promise.all(
      algos.map(async (alg) => {
        const buf = await crypto.subtle.digest(alg, data);
        const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
        return [alg, hex] as const;
      })
    ).then((pairs) => {
      if (alive) setHashes(Object.fromEntries(pairs));
    }).catch(() => {});
    return () => { alive = false; };
  }, [tab, plain]);

  const encoded = useMemo(() => {
    const bytes = new TextEncoder().encode(plain);
    const b64 = btoa(String.fromCharCode(...bytes));
    const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
    return { b64, url: encodeURIComponent(plain), hex };
  }, [plain]);

  return (
    <>
      <div className="toolbar">
        <button type="button" className={`btn ${tab === 'jwt' ? 'active' : ''}`} onClick={() => setTab('jwt')}>JWT Decoder</button>
        <button type="button" className={`btn ${tab === 'encode' ? 'active' : ''}`} onClick={() => setTab('encode')}>Base64 / URL / Hex</button>
        <button type="button" className={`btn ${tab === 'hash' ? 'active' : ''}`} onClick={() => setTab('hash')}>SHA Hash</button>
        <button type="button" className={`btn ${tab === 'uuid' ? 'active' : ''}`} onClick={() => setTab('uuid')}>UUID v4 Generator</button>
      </div>

      {tab === 'jwt' && (
        <>
          <div className="field" style={{ marginBottom: 14 }}>
            <label htmlFor="jwt-in">JWT Token (decoded locally — never sent anywhere)</label>
            <textarea id="jwt-in" className="code-area" style={{ minHeight: 90 }} value={jwt} onChange={(e) => setJwt(e.target.value)} />
          </div>
          {decodedJwt.err ? (
            <p className="status-msg status-err">{decodedJwt.err}</p>
          ) : (
            <>
              <div className="split-2">
                <div className="field"><label>Header</label><textarea className="code-area" style={{ minHeight: 160 }} readOnly value={decodedJwt.header} /></div>
                <div className="field"><label>Payload</label><textarea className="code-area" style={{ minHeight: 160 }} readOnly value={decodedJwt.payload} /></div>
              </div>
              {decodedJwt.exp && <p className="status-msg status-ok">Expires (exp): {decodedJwt.exp}</p>}
            </>
          )}
        </>
      )}

      {tab === 'encode' && (
        <>
          <div className="field" style={{ marginBottom: 14 }}>
            <label htmlFor="enc-in">Input Text</label>
            <textarea id="enc-in" className="code-area" style={{ minHeight: 100 }} value={plain} onChange={(e) => setPlain(e.target.value)} />
          </div>
          <div className="field-grid">
            <div className="field"><label>Base64</label><pre className="cmd-box">{encoded.b64}</pre></div>
            <div className="field"><label>URL Encoded</label><pre className="cmd-box">{encoded.url}</pre></div>
            <div className="field"><label>Hex</label><pre className="cmd-box">{encoded.hex}</pre></div>
          </div>
        </>
      )}

      {tab === 'hash' && (
        <>
          <div className="field" style={{ marginBottom: 14 }}>
            <label htmlFor="hash-in">Text to Hash (Web Crypto API)</label>
            <textarea id="hash-in" className="code-area" style={{ minHeight: 100 }} value={plain} onChange={(e) => setPlain(e.target.value)} />
          </div>
          {Object.entries(hashes).map(([alg, val]) => (
            <div key={alg} className="field" style={{ marginBottom: 10 }}>
              <label>{alg}</label>
              <pre className="cmd-box" style={{ padding: '10px 14px', fontSize: 13 }}>{val}</pre>
            </div>
          ))}
        </>
      )}

      {tab === 'uuid' && (
        <>
          <div className="toolbar">
            <button type="button" className="btn btn-primary" onClick={() => setUuids(Array.from({ length: 8 }, () => crypto.randomUUID()))}>
              Generate 8 UUIDs
            </button>
            <button type="button" className="btn" onClick={() => void navigator.clipboard.writeText(uuids.join('\n'))}>
              Copy All
            </button>
          </div>
          <pre className="cmd-box">{uuids.join('\n')}</pre>
        </>
      )}
    </>
  );
}
