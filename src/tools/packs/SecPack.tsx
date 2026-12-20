import { useEffect, useMemo, useState } from 'react';

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32Decode(str: string): Uint8Array {
  const clean = str.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    value = (value << 5) | B32.indexOf(ch);
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}
function toHex(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
}
function toB64(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}
function fromB64(b64: string): Uint8Array {
  const bin = atob(b64.replace(/\s+/g, ''));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function TotpTool() {
  const [secret, setSecret] = useState('JBSWY3DPEHPK3PXP');
  const [period, setPeriod] = useState(30);
  const [code, setCode] = useState('------');
  const [remain, setRemain] = useState(30);
  const [err, setErr] = useState('');

  useEffect(() => {
    let active = true;
    const tick = async () => {
      try {
        const now = Math.floor(Date.now() / 1000);
        const rem = period - (now % period);
        if (active) setRemain(rem);
        const keyBytes = base32Decode(secret);
        if (!keyBytes.length) {
          if (active) { setCode('------'); setErr('Enter a valid Base32 secret'); }
          return;
        }
        const counter = Math.floor(now / period);
        const msg = new ArrayBuffer(8);
        const view = new DataView(msg);
        view.setUint32(0, Math.floor(counter / 0x100000000));
        view.setUint32(4, counter >>> 0);
        const key = await crypto.subtle.importKey('raw', keyBytes.buffer as ArrayBuffer, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
        const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg));
        const off = sig[sig.length - 1] & 0x0f;
        const bin = ((sig[off] & 0x7f) << 24) | ((sig[off + 1] & 0xff) << 16) | ((sig[off + 2] & 0xff) << 8) | (sig[off + 3] & 0xff);
        if (active) { setCode(String(bin % 1000000).padStart(6, '0')); setErr(''); }
      } catch (e) {
        if (active) setErr(String(e));
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => { active = false; window.clearInterval(id); };
  }, [secret, period]);

  const genRandom = () => {
    const arr = new Uint8Array(16);
    crypto.getRandomValues(arr);
    setSecret(Array.from(arr, (b) => B32[b % 32]).join(''));
  };

  return (
    <>
      <div className="toolbar">
        <input className="input" style={{ flex: 1, minWidth: 220 }} value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="Base32 Secret (e.g. JBSWY3DPEHPK3PXP)" />
        <select className="select" value={period} onChange={(e) => setPeriod(Number(e.target.value))}>
          <option value={30}>30s step</option>
          <option value={60}>60s step</option>
        </select>
        <button className="btn" onClick={genRandom}>Random Secret</button>
      </div>
      {err && <p className="status-msg">{err}</p>}
      <div className="stat-row" style={{ marginTop: 14 }}>
        <div className="stat-card">
          <div className="stat-label">6-Digit TOTP Code</div>
          <div className="stat-val" style={{ fontFamily: 'monospace', letterSpacing: 4 }}>{code.slice(0, 3)} {code.slice(3)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Refreshes In</div>
          <div className="stat-val">{remain}s</div>
        </div>
      </div>
      <div className="toolbar" style={{ marginTop: 10 }}>
        <button className="btn btn-primary" onClick={() => navigator.clipboard?.writeText(code)}>Copy Code</button>
      </div>
    </>
  );
}

function AesTool() {
  const [pass, setPass] = useState('my-secret-passphrase');
  const [plain, setPlain] = useState('Top secret message encrypted locally with AES-256-GCM.');
  const [cipher, setCipher] = useState('');
  const [status, setStatus] = useState('');

  const derive = async (pw: string, salt: Uint8Array) => {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt.buffer as ArrayBuffer, iterations: 100000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  };

  const encrypt = async () => {
    try {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await derive(pass, salt);
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plain)));
      const out = new Uint8Array(salt.length + iv.length + ct.length);
      out.set(salt, 0); out.set(iv, 16); out.set(ct, 28);
      setCipher(toB64(out));
      setStatus('Encrypted with AES-256-GCM + PBKDF2 (100k iterations).');
    } catch (e) { setStatus(`Error: ${String(e)}`); }
  };

  const decrypt = async () => {
    try {
      const data = fromB64(cipher);
      const salt = data.slice(0, 16);
      const iv = data.slice(16, 28);
      const ct = data.slice(28);
      const key = await derive(pass, salt);
      const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
      setPlain(new TextDecoder().decode(pt));
      setStatus('Decrypted successfully.');
    } catch { setStatus('Decryption failed: wrong passphrase or corrupted payload.'); }
  };

  return (
    <>
      <div className="toolbar">
        <input className="input" type="password" style={{ flex: 1 }} value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Passphrase" />
        <button className="btn btn-primary" onClick={encrypt}>Encrypt →</button>
        <button className="btn" onClick={decrypt}>← Decrypt</button>
      </div>
      {status && <p className="status-msg">{status}</p>}
      <div className="split" style={{ marginTop: 10 }}>
        <div><label className="stat-label">Plaintext</label><textarea className="code-area" value={plain} onChange={(e) => setPlain(e.target.value)} /></div>
        <div><label className="stat-label">Ciphertext (Base64)</label><textarea className="code-area" value={cipher} onChange={(e) => setCipher(e.target.value)} /></div>
      </div>
    </>
  );
}

function HmacTool() {
  const [msg, setMsg] = useState('{"event":"payment.succeeded","amount":500}');
  const [keyStr, setKeyStr] = useState('whsec_demo_secret');
  const [alg, setAlg] = useState<'SHA-256' | 'SHA-512' | 'SHA-1'>('SHA-256');
  const [hex, setHex] = useState('');
  const [b64, setB64] = useState('');

  useEffect(() => {
    let ok = true;
    (async () => {
      const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(keyStr), { name: 'HMAC', hash: alg }, false, ['sign']);
      const sig = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg));
      if (ok) { setHex(toHex(sig)); setB64(toB64(sig)); }
    })();
    return () => { ok = false; };
  }, [msg, keyStr, alg]);

  return (
    <>
      <div className="toolbar">
        <input className="input" style={{ flex: 1 }} value={keyStr} onChange={(e) => setKeyStr(e.target.value)} placeholder="Secret key" />
        <select className="select" value={alg} onChange={(e) => setAlg(e.target.value as 'SHA-256' | 'SHA-512' | 'SHA-1')}>
          <option value="SHA-256">HMAC-SHA256</option>
          <option value="SHA-512">HMAC-SHA512</option>
          <option value="SHA-1">HMAC-SHA1</option>
        </select>
      </div>
      <textarea className="code-area" style={{ minHeight: 110, marginTop: 10 }} value={msg} onChange={(e) => setMsg(e.target.value)} />
      <div className="stat-card" style={{ marginTop: 12 }}>
        <div className="stat-label">Hex Digest</div>
        <div style={{ fontFamily: 'monospace', wordBreak: 'break-all', marginTop: 4 }}>{hex}</div>
        <button className="btn btn-sm" style={{ marginTop: 8 }} onClick={() => navigator.clipboard?.writeText(hex)}>Copy Hex</button>
      </div>
      <div className="stat-card" style={{ marginTop: 10 }}>
        <div className="stat-label">Base64 Digest</div>
        <div style={{ fontFamily: 'monospace', wordBreak: 'break-all', marginTop: 4 }}>{b64}</div>
        <button className="btn btn-sm" style={{ marginTop: 8 }} onClick={() => navigator.clipboard?.writeText(b64)}>Copy Base64</button>
      </div>
    </>
  );
}

function CertTool() {
  const [pem, setPem] = useState('');
  const [info, setInfo] = useState<{ type: string; bytes: number; sha256: string; strings: string[] } | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    const trimmed = pem.trim();
    if (!trimmed) { setInfo(null); setErr(''); return; }
    const m = trimmed.match(/-----BEGIN ([A-Z0-9 ]+)-----([\s\S]+?)-----END \1-----/);
    if (!m) { setErr('Paste a valid PEM block (-----BEGIN CERTIFICATE----- ...).'); setInfo(null); return; }
    let ok = true;
    (async () => {
      try {
        const der = fromB64(m[2]);
        const hash = await crypto.subtle.digest('SHA-256', der.buffer as ArrayBuffer);
        const fp = toHex(hash).match(/.{2}/g)?.join(':').toUpperCase() ?? '';
        const txt = new TextDecoder('latin1').decode(der);
        const strings = Array.from(new Set((txt.match(/[A-Za-z0-9.*@/_-]{4,}/g) ?? []).slice(0, 24)));
        if (ok) { setInfo({ type: m[1], bytes: der.length, sha256: fp, strings }); setErr(''); }
      } catch (e) { if (ok) { setErr(String(e)); setInfo(null); } }
    })();
    return () => { ok = false; };
  }, [pem]);

  return (
    <>
      <textarea className="code-area" value={pem} onChange={(e) => setPem(e.target.value)} placeholder="Paste PEM certificate or public key (-----BEGIN CERTIFICATE-----)..." />
      {err && <p className="status-msg">{err}</p>}
      {info && (
        <div className="stat-card" style={{ marginTop: 12 }}>
          <div className="stat-row">
            <div className="stat-card"><div className="stat-label">PEM Block</div><div className="stat-val" style={{ fontSize: 16 }}>{info.type}</div></div>
            <div className="stat-card"><div className="stat-label">DER Size</div><div className="stat-val">{info.bytes} B</div></div>
          </div>
          <div className="stat-label" style={{ marginTop: 10 }}>SHA-256 Fingerprint</div>
          <div style={{ fontFamily: 'monospace', wordBreak: 'break-all', fontSize: 12 }}>{info.sha256}</div>
          <div className="stat-label" style={{ marginTop: 10 }}>Extracted Printable Fields (CN / O / SAN / Issuer)</div>
          <div className="toolbar" style={{ marginTop: 6 }}>
            {info.strings.map((s, i) => <span key={i} className="slug-pill">{s}</span>)}
          </div>
        </div>
      )}
    </>
  );
}

function RsaTool() {
  const [alg, setAlg] = useState<'RSA-2048' | 'ECDSA-P256'>('RSA-2048');
  const [pubPem, setPubPem] = useState('');
  const [privPem, setPrivPem] = useState('');
  const [busy, setBusy] = useState(false);

  const wrap = (label: string, buf: ArrayBuffer) => {
    const b64 = toB64(buf).match(/.{1,64}/g)?.join('\n') ?? '';
    return `-----BEGIN ${label}-----\n${b64}\n-----END ${label}-----`;
  };

  const gen = async () => {
    setBusy(true);
    try {
      const pair = alg === 'RSA-2048'
        ? await crypto.subtle.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt'])
        : await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
      const pub = await crypto.subtle.exportKey('spki', pair.publicKey);
      const priv = await crypto.subtle.exportKey('pkcs8', pair.privateKey);
      setPubPem(wrap('PUBLIC KEY', pub));
      setPrivPem(wrap('PRIVATE KEY', priv));
    } finally { setBusy(false); }
  };

  return (
    <>
      <div className="toolbar">
        <select className="select" value={alg} onChange={(e) => setAlg(e.target.value as 'RSA-2048' | 'ECDSA-P256')}>
          <option value="RSA-2048">RSA-2048 (OAEP / SPKI + PKCS8)</option>
          <option value="ECDSA-P256">ECDSA P-256 (SPKI + PKCS8)</option>
        </select>
        <button className="btn btn-primary" onClick={gen} disabled={busy}>{busy ? 'Generating...' : 'Generate Keypair'}</button>
      </div>
      <div className="split" style={{ marginTop: 12 }}>
        <div>
          <div className="toolbar" style={{ justifyContent: 'space-between' }}>
            <span className="stat-label">Public Key (PEM)</span>
            {pubPem && <button className="btn btn-sm" onClick={() => navigator.clipboard?.writeText(pubPem)}>Copy</button>}
          </div>
          <textarea className="code-area" readOnly value={pubPem} placeholder="Click Generate Keypair..." />
        </div>
        <div>
          <div className="toolbar" style={{ justifyContent: 'space-between' }}>
            <span className="stat-label">Private Key (PEM — stays in memory only)</span>
            {privPem && <button className="btn btn-sm" onClick={() => navigator.clipboard?.writeText(privPem)}>Copy</button>}
          </div>
          <textarea className="code-area" readOnly value={privPem} placeholder="Private key appears here..." />
        </div>
      </div>
    </>
  );
}

function SriTool() {
  const [content, setContent] = useState('console.log("Hello Subresource Integrity!");');
  const [url, setUrl] = useState('https://cdn.example.com/app.min.js');
  const [hashes, setHashes] = useState<{ sha256: string; sha384: string; sha512: string }>({ sha256: '', sha384: '', sha512: '' });

  useEffect(() => {
    let ok = true;
    (async () => {
      const data = new TextEncoder().encode(content);
      const [h256, h384, h512] = await Promise.all([
        crypto.subtle.digest('SHA-256', data),
        crypto.subtle.digest('SHA-384', data),
        crypto.subtle.digest('SHA-512', data),
      ]);
      if (ok) setHashes({ sha256: `sha256-${toB64(h256)}`, sha384: `sha384-${toB64(h384)}`, sha512: `sha512-${toB64(h512)}` });
    })();
    return () => { ok = false; };
  }, [content]);

  const tag = `<script src="${url}" integrity="${hashes.sha384}" crossorigin="anonymous"></script>`;

  return (
    <>
      <div className="toolbar">
        <input className="input" style={{ flex: 1 }} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="CDN Script URL" />
        <input type="file" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setContent(await f.text()); }} />
      </div>
      <textarea className="code-area" style={{ minHeight: 110, marginTop: 10 }} value={content} onChange={(e) => setContent(e.target.value)} />
      <div className="stat-card" style={{ marginTop: 12 }}>
        <div className="stat-label">Ready-to-paste &lt;script&gt; Tag (SHA-384)</div>
        <pre style={{ overflowX: 'auto', fontSize: 12 }}>{tag}</pre>
        <button className="btn btn-primary btn-sm" onClick={() => navigator.clipboard?.writeText(tag)}>Copy Tag</button>
      </div>
      <div className="stat-card" style={{ marginTop: 10, fontFamily: 'monospace', fontSize: 12, wordBreak: 'break-all' }}>
        <div><strong>SHA-256:</strong> {hashes.sha256}</div>
        <div style={{ marginTop: 6 }}><strong>SHA-384:</strong> {hashes.sha384}</div>
        <div style={{ marginTop: 6 }}><strong>SHA-512:</strong> {hashes.sha512}</div>
      </div>
    </>
  );
}

function ChecksumTool() {
  const [expected, setExpected] = useState('');
  const [res, setRes] = useState<{ name: string; size: number; sha256: string; sha512: string; sha1: string } | null>(null);

  const onFile = async (f?: File) => {
    if (!f) return;
    const buf = await f.arrayBuffer();
    const [s1, s256, s512] = await Promise.all([
      crypto.subtle.digest('SHA-1', buf),
      crypto.subtle.digest('SHA-256', buf),
      crypto.subtle.digest('SHA-512', buf),
    ]);
    setRes({ name: f.name, size: f.size, sha1: toHex(s1), sha256: toHex(s256), sha512: toHex(s512) });
  };

  const exp = expected.trim().toLowerCase();
  const matched = res && exp && (res.sha256 === exp || res.sha512 === exp || res.sha1 === exp);

  return (
    <>
      <div className="toolbar">
        <input type="file" onChange={(e) => onFile(e.target.files?.[0])} />
        <input className="input" style={{ flex: 1 }} value={expected} onChange={(e) => setExpected(e.target.value)} placeholder="Optional: paste expected SHA-256 / SHA-512 / SHA-1 to verify..." />
      </div>
      {res && (
        <div className="stat-card" style={{ marginTop: 12 }}>
          <div className="toolbar" style={{ justifyContent: 'space-between' }}>
            <strong>{res.name} ({(res.size / 1024).toFixed(1)} KB)</strong>
            {exp && <span className="slug-pill" style={{ background: matched ? '#dcfce7' : '#fee2e2', color: matched ? '#166534' : '#991b1b' }}>{matched ? 'MATCHED' : 'MISMATCH'}</span>}
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: 12, wordBreak: 'break-all', marginTop: 10 }}>
            <div><strong>SHA-256:</strong> {res.sha256}</div>
            <div style={{ marginTop: 6 }}><strong>SHA-512:</strong> {res.sha512}</div>
            <div style={{ marginTop: 6 }}><strong>SHA-1:</strong> {res.sha1}</div>
          </div>
        </div>
      )}
    </>
  );
}

function RedactTool() {
  const [input, setInput] = useState('User alice@example.com logged in from 192.168.1.42 with Bearer eyJhbGciOiJIUzI1NiJ9.abc.def and key sk_live_99481234567890abcdef. Phone: +1-555-234-5678.');
  const [opts, setOpts] = useState({ email: true, ip: true, jwt: true, key: true, phone: true });

  const output = useMemo(() => {
    let s = input;
    if (opts.email) s = s.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[REDACTED_EMAIL]');
    if (opts.ip) s = s.replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '[REDACTED_IP]');
    if (opts.jwt) s = s.replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, '[REDACTED_JWT]');
    if (opts.key) s = s.replace(/\b(?:sk|pk|api|ghp|AIza)[A-Za-z0-9_-]{12,}\b/g, '[REDACTED_SECRET]');
    if (opts.phone) s = s.replace(/(?:\+?\d[\d\s-]{8,}\d)/g, '[REDACTED_PHONE]');
    return s;
  }, [input, opts]);

  return (
    <>
      <div className="toolbar">
        {(['email', 'ip', 'jwt', 'key', 'phone'] as const).map((k) => (
          <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <input type="checkbox" checked={opts[k]} onChange={(e) => setOpts({ ...opts, [k]: e.target.checked })} />
            {k.toUpperCase()}
          </label>
        ))}
        <button className="btn btn-primary btn-sm" onClick={() => navigator.clipboard?.writeText(output)}>Copy Redacted</button>
      </div>
      <div className="split" style={{ marginTop: 10 }}>
        <textarea className="code-area" value={input} onChange={(e) => setInput(e.target.value)} />
        <textarea className="code-area" readOnly value={output} />
      </div>
    </>
  );
}

function PassCheckTool() {
  const [pw, setPw] = useState('Correct-Horse-Battery-42!');
  const analysis = useMemo(() => {
    let pool = 0;
    if (/[a-z]/.test(pw)) pool += 26;
    if (/[A-Z]/.test(pw)) pool += 26;
    if (/[0-9]/.test(pw)) pool += 10;
    if (/[^A-Za-z0-9]/.test(pw)) pool += 33;
    const entropy = pw.length && pool ? pw.length * Math.log2(pool) : 0;
    const guessesPerSec = 1e10; // fast GPU hash rig
    const secs = entropy > 0 ? Math.pow(2, entropy) / guessesPerSec : 0;
    const fmt = (s: number) => {
      if (s < 1) return 'Instant';
      if (s < 60) return `${s.toFixed(1)} sec`;
      if (s < 3600) return `${(s / 60).toFixed(1)} min`;
      if (s < 86400) return `${(s / 3600).toFixed(1)} hours`;
      if (s < 31536000) return `${(s / 86400).toFixed(1)} days`;
      const yrs = s / 31536000;
      if (yrs < 1e6) return `${yrs.toFixed(1)} years`;
      return `${(yrs / 1e9).toFixed(1)}B+ years`;
    };
    const level = entropy < 36 ? 'Weak' : entropy < 60 ? 'Fair' : entropy < 80 ? 'Strong' : 'Very Strong';
    return { pool, entropy: entropy.toFixed(1), crack: fmt(secs), level };
  }, [pw]);

  return (
    <>
      <input className="input" style={{ width: '100%' }} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Type a password to test offline..." />
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Strength</div><div className="stat-val">{analysis.level}</div></div>
        <div className="stat-card"><div className="stat-label">Entropy</div><div className="stat-val">{analysis.entropy} bits</div></div>
        <div className="stat-card"><div className="stat-label">Charset Size</div><div className="stat-val">{analysis.pool}</div></div>
        <div className="stat-card"><div className="stat-label">GPU Crack Est.</div><div className="stat-val" style={{ fontSize: 18 }}>{analysis.crack}</div></div>
      </div>
    </>
  );
}

function CspTool() {
  const [dirs, setDirs] = useState<Record<string, string>>({
    'default-src': "'self'",
    'script-src': "'self'",
    'style-src': "'self' 'unsafe-inline'",
    'img-src': "'self' data: https:",
    'connect-src': "'self'",
    'frame-ancestors': "'none'",
  });
  const header = Object.entries(dirs).filter(([, v]) => v.trim()).map(([k, v]) => `${k} ${v.trim()}`).join('; ');

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
        {Object.entries(dirs).map(([k, v]) => (
          <div key={k} className="stat-card">
            <label className="stat-label">{k}</label>
            <input className="input" style={{ width: '100%', marginTop: 6 }} value={v} onChange={(e) => setDirs({ ...dirs, [k]: e.target.value })} />
          </div>
        ))}
      </div>
      <div className="stat-card" style={{ marginTop: 12 }}>
        <div className="stat-label">Content-Security-Policy Header</div>
        <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontSize: 12 }}>Content-Security-Policy: {header}</pre>
        <button className="btn btn-primary btn-sm" onClick={() => navigator.clipboard?.writeText(`Content-Security-Policy: ${header}`)}>Copy Header</button>
      </div>
    </>
  );
}

export default function SecPack({ slug }: { slug: string }) {
  switch (slug) {
    case 'totp': return <TotpTool />;
    case 'aes': return <AesTool />;
    case 'hmac': return <HmacTool />;
    case 'cert': return <CertTool />;
    case 'rsa': return <RsaTool />;
    case 'sri': return <SriTool />;
    case 'checksum': return <ChecksumTool />;
    case 'redact': return <RedactTool />;
    case 'passcheck': return <PassCheckTool />;
    case 'csp': return <CspTool />;
    default: return <p className="status-msg">Tool not found.</p>;
  }
}
