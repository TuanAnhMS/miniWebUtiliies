import { useMemo, useState } from 'react';

const MORSE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---',
  K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
  U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.',
};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));

const LOREM_WORDS = 'aurora bright clarity craft delta ember flow gentle harbor insight journey kernel lantern meadow nexus orbit prism quartz radiant serene timber unity vertex wisdom zenith spark vision balance focus bloom'.split(' ');

function WordCounter() {
  const [text, setText] = useState('MiniWebUtilities runs 100% locally in your browser. Fast, bright, and completely private.');
  const stats = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/) : [];
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim()).length;
    const paras = text.split(/\n\s*\n/).filter((p) => p.trim()).length;
    const freq = new Map<string, number>();
    for (const w of words) {
      const k = w.toLowerCase().replace(/[^a-z0-9\u00C0-\u024F\u1E00-\u1EFF]/gi, '');
      if (k.length > 2) freq.set(k, (freq.get(k) ?? 0) + 1);
    }
    const top = Array.from(freq.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8);
    return { words: words.length, chars: text.length, noSpace: text.replace(/\s/g, '').length, sentences, paras, readMin: Math.max(1, Math.ceil(words.length / 200)), top };
  }, [text]);

  return (
    <>
      <div className="stat-row">
        <div className="stat-card"><div className="stat-label">Words</div><div className="stat-val">{stats.words}</div></div>
        <div className="stat-card"><div className="stat-label">Characters</div><div className="stat-val">{stats.chars}</div></div>
        <div className="stat-card"><div className="stat-label">No Spaces</div><div className="stat-val">{stats.noSpace}</div></div>
        <div className="stat-card"><div className="stat-label">Sentences</div><div className="stat-val">{stats.sentences}</div></div>
        <div className="stat-card"><div className="stat-label">Read Time</div><div className="stat-val">~{stats.readMin}m</div></div>
      </div>
      <textarea className="code-area" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste text..." />
      {stats.top.length > 0 && (
        <div className="toolbar" style={{ marginTop: 12 }}>
          {stats.top.map(([w, c]) => <span key={w} className="slug-pill">{w}: {c}</span>)}
        </div>
      )}
    </>
  );
}

function CaseConverter() {
  const [text, setText] = useState('hello world from miniWebUtilities');
  const words = useMemo(() => text.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').trim().split(/\s+/).filter(Boolean), [text]);
  const outs = [
    ['UPPERCASE', text.toUpperCase()],
    ['lowercase', text.toLowerCase()],
    ['Title Case', words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ')],
    ['camelCase', words.map((w, i) => (i ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase())).join('')],
    ['PascalCase', words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join('')],
    ['snake_case', words.map((w) => w.toLowerCase()).join('_')],
    ['kebab-case', words.map((w) => w.toLowerCase()).join('-')],
    ['CONSTANT_CASE', words.map((w) => w.toUpperCase()).join('_')],
  ];
  return (
    <>
      <div className="field" style={{ marginBottom: 14 }}>
        <label>Input Text</label>
        <textarea className="code-area" style={{ minHeight: 110 }} value={text} onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="field-grid">
        {outs.map(([label, val]) => (
          <div key={label} className="stat-card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="stat-label">{label}</div>
            <code style={{ fontSize: 13, wordBreak: 'break-all' }}>{val}</code>
            <button type="button" className="btn" style={{ alignSelf: 'flex-start', padding: '4px 10px' }} onClick={() => void navigator.clipboard.writeText(val)}>Copy</button>
          </div>
        ))}
      </div>
    </>
  );
}

function DedupSort() {
  const [raw, setRaw] = useState('banana\napple\norange\napple\n  banana  \n\ncherry');
  const [trim, setTrim] = useState(true);
  const [noEmpty, setNoEmpty] = useState(true);
  const [sortDir, setSortDir] = useState<'none' | 'asc' | 'desc'>('asc');

  const out = useMemo(() => {
    let lines = raw.split(/\r?\n/);
    if (trim) lines = lines.map((l) => l.trim());
    if (noEmpty) lines = lines.filter(Boolean);
    lines = Array.from(new Set(lines));
    if (sortDir === 'asc') lines.sort((a, b) => a.localeCompare(b));
    if (sortDir === 'desc') lines.sort((a, b) => b.localeCompare(a));
    return lines.join('\n');
  }, [raw, trim, noEmpty, sortDir]);

  return (
    <>
      <div className="toolbar">
        <label className="btn"><input type="checkbox" checked={trim} onChange={(e) => setTrim(e.target.checked)} /> Trim</label>
        <label className="btn"><input type="checkbox" checked={noEmpty} onChange={(e) => setNoEmpty(e.target.checked)} /> Remove Empty</label>
        <select className="lang-select" value={sortDir} onChange={(e) => setSortDir(e.target.value as typeof sortDir)}>
          <option value="none">Keep Order</option>
          <option value="asc">Sort A → Z</option>
          <option value="desc">Sort Z → A</option>
        </select>
        <button type="button" className="btn btn-primary" onClick={() => void navigator.clipboard.writeText(out)}>Copy Result</button>
      </div>
      <div className="split-2">
        <div className="field"><label>Input Lines</label><textarea className="code-area" value={raw} onChange={(e) => setRaw(e.target.value)} /></div>
        <div className="field"><label>Unique Lines ({out ? out.split('\n').length : 0})</label><textarea className="code-area" readOnly value={out} /></div>
      </div>
    </>
  );
}

function LoremGen() {
  const [paras, setParas] = useState(3);
  const [seed, setSeed] = useState(1);
  const text = useMemo(() => {
    let x = seed * 9301 + 49297;
    const next = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
    return Array.from({ length: paras }, () =>
      Array.from({ length: 4 }, () => {
        const len = 8 + Math.floor(next() * 8);
        const ws = Array.from({ length: len }, () => LOREM_WORDS[Math.floor(next() * LOREM_WORDS.length)]);
        ws[0] = ws[0][0].toUpperCase() + ws[0].slice(1);
        return `${ws.join(' ')}.`;
      }).join(' ')
    ).join('\n\n');
  }, [paras, seed]);

  return (
    <>
      <div className="toolbar">
        <label className="btn">Paragraphs: <input type="number" min={1} max={20} value={paras} onChange={(e) => setParas(Number(e.target.value))} style={{ width: 64, marginLeft: 6 }} /></label>
        <button type="button" className="btn btn-primary" onClick={() => setSeed((s) => s + 1)}>Regenerate</button>
        <button type="button" className="btn" onClick={() => void navigator.clipboard.writeText(text)}>Copy</button>
      </div>
      <textarea className="code-area" readOnly value={text} />
    </>
  );
}

function SlugTool() {
  const [title, setTitle] = useState('Chào buổi sáng! 100 Công Cụ Web Miễn Phí 2026');
  const [sep, setSep] = useState('-');
  const slug = useMemo(
    () =>
      title
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, sep)
        .replace(new RegExp(`^\\${sep}+|\\${sep}+$`, 'g'), ''),
    [title, sep]
  );
  return (
    <>
      <div className="field-grid">
        <div className="field" style={{ gridColumn: 'span 2' }}><label>Title / Filename</label><input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div className="field">
          <label>Separator</label>
          <select value={sep} onChange={(e) => setSep(e.target.value)}>
            <option value="-">Hyphen (-)</option>
            <option value="_">Underscore (_)</option>
          </select>
        </div>
      </div>
      <pre className="cmd-box">{slug}</pre>
      <div className="toolbar" style={{ marginTop: 12 }}>
        <button type="button" className="btn btn-primary" onClick={() => void navigator.clipboard.writeText(slug)}>Copy Slug</button>
      </div>
    </>
  );
}

function FindReplace() {
  const [text, setText] = useState('Order #101: $45\nOrder #102: $89\nOrder #103: $120');
  const [find, setFind] = useState('#(\\d+)');
  const [rep, setRep] = useState('ID-$1');
  const [useRe, setUseRe] = useState(true);

  const out = useMemo(() => {
    if (!find) return text;
    try {
      return useRe ? text.replace(new RegExp(find, 'g'), rep) : text.split(find).join(rep);
    } catch (e) {
      return `Regex error: ${(e as Error).message}`;
    }
  }, [text, find, rep, useRe]);

  return (
    <>
      <div className="field-grid">
        <div className="field"><label>Find</label><input value={find} onChange={(e) => setFind(e.target.value)} /></div>
        <div className="field"><label>Replace With</label><input value={rep} onChange={(e) => setRep(e.target.value)} /></div>
        <div className="toolbar" style={{ alignItems: 'end', marginBottom: 0 }}>
          <label className="btn"><input type="checkbox" checked={useRe} onChange={(e) => setUseRe(e.target.checked)} /> Regex</label>
          <button type="button" className="btn btn-primary" onClick={() => void navigator.clipboard.writeText(out)}>Copy</button>
        </div>
      </div>
      <div className="split-2">
        <div className="field"><label>Input</label><textarea className="code-area" value={text} onChange={(e) => setText(e.target.value)} /></div>
        <div className="field"><label>Output</label><textarea className="code-area" readOnly value={out} /></div>
      </div>
    </>
  );
}

function CleanUnicode() {
  const [text, setText] = useState('“Hello\u200B World” — it’s\u00A0clean!\t  ');
  const cleaned = useMemo(
    () =>
      text
        .replace(/[\u200B-\u200D\uFEFF]/g, '')
        .replace(/\u00A0/g, ' ')
        .replace(/[“”]/g, '"')
        .replace(/[‘’]/g, "'")
        .replace(/[—–]/g, '-')
        .replace(/[ \t]+/g, ' ')
        .trim(),
    [text]
  );
  const hiddenCount = (text.match(/[\u200B-\u200D\uFEFF\u00A0]/g) ?? []).length;
  return (
    <>
      <div className="toolbar">
        <span className="slug-pill">Invisible chars detected: {hiddenCount}</span>
        <button type="button" className="btn btn-primary" onClick={() => void navigator.clipboard.writeText(cleaned)}>Copy Cleaned</button>
      </div>
      <div className="split-2">
        <div className="field"><label>Raw Text</label><textarea className="code-area" value={text} onChange={(e) => setText(e.target.value)} /></div>
        <div className="field"><label>Cleaned Plain Text</label><textarea className="code-area" readOnly value={cleaned} /></div>
      </div>
    </>
  );
}

function MorseTool() {
  const [text, setText] = useState('HELLO WORLD');
  const [morse, setMorse] = useState('.... . .-.. .-.. --- / .-- --- .-. .-.. -..');

  const encode = (s: string) =>
    s
      .toUpperCase()
      .split(' ')
      .map((w) => w.split('').map((c) => MORSE[c] ?? '').filter(Boolean).join(' '))
      .join(' / ');

  const decode = (m: string) =>
    m
      .trim()
      .split(' / ')
      .map((w) => w.split(/\s+/).map((c) => MORSE_REV[c] ?? '').join(''))
      .join(' ');

  const play = () => {
    const ctx = new AudioContext();
    let t = ctx.currentTime + 0.05;
    const unit = 0.07;
    for (const ch of morse) {
      if (ch === '.' || ch === '-') {
        const dur = ch === '.' ? unit : unit * 3;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.frequency.value = 650;
        g.gain.value = 0.2;
        osc.connect(g).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + dur);
        t += dur + unit;
      } else if (ch === ' ') t += unit * 2;
      else if (ch === '/') t += unit * 4;
    }
  };

  return (
    <>
      <div className="toolbar">
        <button type="button" className="btn btn-primary" onClick={play}>Play Morse Audio</button>
        <button type="button" className="btn" onClick={() => void navigator.clipboard.writeText(morse)}>Copy Morse</button>
      </div>
      <div className="split-2">
        <div className="field">
          <label>Text</label>
          <textarea className="code-area" style={{ minHeight: 160 }} value={text} onChange={(e) => { setText(e.target.value); setMorse(encode(e.target.value)); }} />
        </div>
        <div className="field">
          <label>Morse Code</label>
          <textarea className="code-area" style={{ minHeight: 160 }} value={morse} onChange={(e) => { setMorse(e.target.value); setText(decode(e.target.value)); }} />
        </div>
      </div>
    </>
  );
}

function FancyFont() {
  const [text, setText] = useState('MiniWebUtilities 2026');
  const mapRange = (s: string, upStart: number, loStart: number) =>
    Array.from(s)
      .map((c) => {
        const code = c.charCodeAt(0);
        if (code >= 65 && code <= 90) return String.fromCodePoint(upStart + (code - 65));
        if (code >= 97 && code <= 122) return String.fromCodePoint(loStart + (code - 97));
        return c;
      })
      .join('');

  const styles = [
    ['Bold Sans', mapRange(text, 0x1d5d4, 0x1d5ee)],
    ['Italic Sans', mapRange(text, 0x1d608, 0x1d622)],
    ['Bold Serif', mapRange(text, 0x1d400, 0x1d41a)],
    ['Monospace', mapRange(text, 0x1d670, 0x1d68a)],
    ['Script', mapRange(text, 0x1d4d0, 0x1d4ea)],
    ['Double-Struck', mapRange(text, 0x1d538, 0x1d552)],
  ];
  return (
    <>
      <div className="field" style={{ marginBottom: 14 }}><label>Input Text</label><input value={text} onChange={(e) => setText(e.target.value)} /></div>
      <div className="field-grid">
        {styles.map(([lbl, v]) => (
          <div key={lbl} className="stat-card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="stat-label">{lbl}</div>
            <div style={{ fontSize: 18 }}>{v}</div>
            <button type="button" className="btn" style={{ alignSelf: 'flex-start', padding: '4px 10px' }} onClick={() => void navigator.clipboard.writeText(v)}>Copy</button>
          </div>
        ))}
      </div>
    </>
  );
}

function ReadabilityTool() {
  const [text, setText] = useState('Clear writing helps readers understand ideas quickly. Short sentences keep attention high and make technical guides pleasant to read.');
  const metrics = useMemo(() => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const sents = Math.max(1, text.split(/[.!?]+/).filter((s) => s.trim()).length);
    const syl = words.reduce((a, w) => a + Math.max(1, (w.toLowerCase().match(/[aeiouy]+/g) ?? []).length), 0);
    const wps = words.length / sents;
    const spw = words.length ? syl / words.length : 1;
    const flesch = Math.round(206.835 - 1.015 * wps - 84.6 * spw);
    const grade = Math.max(1, Math.round(0.39 * wps + 11.8 * spw - 15.59));
    return { flesch: Math.max(0, Math.min(100, flesch)), grade, avgWords: wps.toFixed(1) };
  }, [text]);

  return (
    <>
      <div className="stat-row">
        <div className="stat-card"><div className="stat-label">Flesch Reading Ease</div><div className="stat-val">{metrics.flesch}/100</div></div>
        <div className="stat-card"><div className="stat-label">Grade Level</div><div className="stat-val">Grade {metrics.grade}</div></div>
        <div className="stat-card"><div className="stat-label">Avg Words / Sentence</div><div className="stat-val">{metrics.avgWords}</div></div>
      </div>
      <textarea className="code-area" value={text} onChange={(e) => setText(e.target.value)} />
    </>
  );
}

export default function TextPack({ slug }: { slug: string }) {
  switch (slug) {
    case 'wc': return <WordCounter />;
    case 'case': return <CaseConverter />;
    case 'dedup': return <DedupSort />;
    case 'lorem': return <LoremGen />;
    case 'slug': return <SlugTool />;
    case 'find': return <FindReplace />;
    case 'clean': return <CleanUnicode />;
    case 'morse': return <MorseTool />;
    case 'fancy': return <FancyFont />;
    case 'read': return <ReadabilityTool />;
    default: return null;
  }
}
