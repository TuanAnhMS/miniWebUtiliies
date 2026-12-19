import { useMemo, useState } from 'react';

const WORDS = ['amber', 'anchor', 'atlas', 'aurora', 'bamboo', 'beacon', 'breeze', 'canyon', 'cedar', 'cipher', 'cobalt', 'comet', 'coral', 'cosmos', 'crystal', 'delta', 'echo', 'ember', 'falcon', 'fjord', 'forest', 'galaxy', 'glacier', 'harbor', 'horizon', 'indigo', 'island', 'jasper', 'kernel', 'lagoon', 'lantern', 'lotus', 'magnet', 'meadow', 'meteor', 'nebula', 'nectar', 'ocean', 'onyx', 'orbit', 'osprey', 'pebble', 'phoenix', 'pixel', 'planet', 'prism', 'pulsar', 'quartz', 'raven', 'river', 'saffron', 'saturn', 'shadow', 'signal', 'silver', 'solar', 'spark', 'spiral', 'summit', 'timber', 'topaz', 'tulip', 'umbra', 'velvet', 'vertex', 'voyage', 'willow', 'zephyr'];

function randInt(max: number): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % max;
}

export default function PassTool() {
  const [mode, setMode] = useState<'password' | 'passphrase'>('password');
  const [len, setLen] = useState(20);
  const [wordCount, setWordCount] = useState(5);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [seed, setSeed] = useState(0);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const { list, entropy } = useMemo(() => {
    void seed;
    const out: string[] = [];
    if (mode === 'passphrase') {
      for (let k = 0; k < 5; k++) {
        const ws = Array.from({ length: wordCount }, () => WORDS[randInt(WORDS.length)]);
        out.push(ws.join('-') + (digits ? `-${randInt(90) + 10}` : ''));
      }
      const bits = Math.round(wordCount * Math.log2(WORDS.length) + (digits ? 6.5 : 0));
      return { list: out, entropy: bits };
    }
    let pool = '';
    if (lower) pool += 'abcdefghijklmnopqrstuvwxyz';
    if (upper) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (digits) pool += '0123456789';
    if (symbols) pool += '!@#$%^&*()-_=+[]{};:,.?';
    if (!pool) pool = 'abcdefghijklmnopqrstuvwxyz0123456789';
    for (let k = 0; k < 5; k++) {
      let s = '';
      for (let i = 0; i < len; i++) s += pool[randInt(pool.length)];
      out.push(s);
    }
    return { list: out, entropy: Math.round(len * Math.log2(pool.length)) };
  }, [mode, len, wordCount, upper, lower, digits, symbols, seed]);

  const strength = entropy >= 90 ? 'Very Strong' : entropy >= 65 ? 'Strong' : entropy >= 45 ? 'Moderate' : 'Weak';

  return (
    <>
      <div className="toolbar">
        <button type="button" className={`btn ${mode === 'password' ? 'active' : ''}`} onClick={() => setMode('password')}>Random Password</button>
        <button type="button" className={`btn ${mode === 'passphrase' ? 'active' : ''}`} onClick={() => setMode('passphrase')}>Memorable Passphrase</button>
        <button type="button" className="btn btn-primary" onClick={() => { setSeed((s) => s + 1); setCopiedIdx(null); }}>Regenerate 5</button>
      </div>

      <div className="stat-row">
        <div className="stat-card"><div className="stat-label">Estimated Entropy</div><div className="stat-val">{entropy} bits</div></div>
        <div className="stat-card"><div className="stat-label">Strength</div><div className="stat-val" style={{ color: entropy >= 65 ? 'var(--ok)' : 'var(--warn)' }}>{strength}</div></div>
      </div>

      {mode === 'password' ? (
        <div className="field-grid">
          <div className="field">
            <label>Length: {len}</label>
            <input type="range" min={8} max={64} value={len} onChange={(e) => setLen(Number(e.target.value))} />
          </div>
          <div className="toolbar" style={{ alignItems: 'end', marginBottom: 0 }}>
            <label className="btn"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> A-Z</label>
            <label className="btn"><input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} /> a-z</label>
            <label className="btn"><input type="checkbox" checked={digits} onChange={(e) => setDigits(e.target.checked)} /> 0-9</label>
            <label className="btn"><input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} /> !@#$</label>
          </div>
        </div>
      ) : (
        <div className="field-grid">
          <div className="field">
            <label>Words: {wordCount}</label>
            <input type="range" min={3} max={10} value={wordCount} onChange={(e) => setWordCount(Number(e.target.value))} />
          </div>
          <div className="toolbar" style={{ alignItems: 'end', marginBottom: 0 }}>
            <label className="btn"><input type="checkbox" checked={digits} onChange={(e) => setDigits(e.target.checked)} /> Append Number</label>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {list.map((pw, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <code className="cmd-box" style={{ flex: 1, padding: '10px 14px', fontSize: 15 }}>{pw}</code>
            <button
              type="button"
              className="btn btn-primary"
              onClick={async () => {
                await navigator.clipboard.writeText(pw);
                setCopiedIdx(i);
              }}
            >
              {copiedIdx === i ? 'Copied!' : 'Copy'}
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
