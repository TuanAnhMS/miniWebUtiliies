import { useEffect, useRef, useState } from 'react';

function PomoTool() {
  const [secs, setSecs] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState<'focus' | 'break'>('focus');

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecs((s) => {
        if (s <= 1) {
          setRunning(false);
          try {
            const ctx = new AudioContext();
            const o = ctx.createOscillator();
            o.frequency.value = 880; o.connect(ctx.destination);
            o.start(); o.stop(ctx.currentTime + 0.25);
          } catch { /* ignore */ }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');

  return (
    <div style={{ textAlign: 'center' }}>
      <div className="toolbar" style={{ justifyContent: 'center' }}>
        <button className={`btn ${mode === 'focus' ? 'btn-primary' : ''}`} onClick={() => { setMode('focus'); setRunning(false); setSecs(25 * 60); }}>Focus 25m</button>
        <button className={`btn ${mode === 'break' ? 'btn-primary' : ''}`} onClick={() => { setMode('break'); setRunning(false); setSecs(5 * 60); }}>Short Break 5m</button>
      </div>
      <div style={{ fontSize: 64, fontWeight: 800, fontFamily: 'monospace', margin: '18px 0' }}>{mm}:{ss}</div>
      <div className="toolbar" style={{ justifyContent: 'center' }}>
        <button className="btn btn-primary" onClick={() => setRunning(!running)}>{running ? 'Pause' : 'Start'}</button>
        <button className="btn" onClick={() => { setRunning(false); setSecs(mode === 'focus' ? 25 * 60 : 5 * 60); }}>Reset</button>
      </div>
    </div>
  );
}

function TimerTool() {
  const [ms, setMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<string[]>([]);

  useEffect(() => {
    if (!running) return;
    const start = performance.now() - ms;
    const id = window.setInterval(() => setMs(performance.now() - start), 40);
    return () => window.clearInterval(id);
  }, [running]);

  const fmt = (t: number) => {
    const m = Math.floor(t / 60000);
    const s = Math.floor((t % 60000) / 1000);
    const cs = Math.floor((t % 1000) / 10);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  };

  return (
    <>
      <div style={{ fontSize: 52, fontWeight: 800, fontFamily: 'monospace', textAlign: 'center', margin: '12px 0' }}>{fmt(ms)}</div>
      <div className="toolbar" style={{ justifyContent: 'center' }}>
        <button className="btn btn-primary" onClick={() => setRunning(!running)}>{running ? 'Pause' : 'Start'}</button>
        <button className="btn" onClick={() => setLaps([fmt(ms), ...laps])}>Lap</button>
        <button className="btn" onClick={() => { setRunning(false); setMs(0); setLaps([]); }}>Reset</button>
      </div>
      {laps.length > 0 && (
        <div className="stat-card" style={{ marginTop: 12, fontFamily: 'monospace' }}>
          {laps.map((l, i) => <div key={i}>Lap #{laps.length - i}: {l}</div>)}
        </div>
      )}
    </>
  );
}

type Task = { id: number; text: string; col: 'todo' | 'doing' | 'done' };
function TodoTool() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try { return JSON.parse(localStorage.getItem('mwu_kanban') || 'null') || [{ id: 1, text: 'Ship 100 new tools', col: 'doing' }, { id: 2, text: 'Drink coffee', col: 'done' }]; }
    catch { return []; }
  });
  const [draft, setDraft] = useState('');
  const save = (next: Task[]) => { setTasks(next); localStorage.setItem('mwu_kanban', JSON.stringify(next)); };
  const add = () => { if (!draft.trim()) return; save([...tasks, { id: Date.now(), text: draft.trim(), col: 'todo' }]); setDraft(''); };

  return (
    <>
      <div className="toolbar">
        <input className="input" style={{ flex: 1 }} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="Add a new task..." />
        <button className="btn btn-primary" onClick={add}>Add</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginTop: 12 }}>
        {(['todo', 'doing', 'done'] as const).map((col) => (
          <div key={col} className="stat-card">
            <div className="stat-label" style={{ marginBottom: 8 }}>{col.toUpperCase()}</div>
            {tasks.filter((t) => t.col === col).map((t) => (
              <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 6, padding: 8, borderRadius: 8, background: 'var(--bg-soft)' }}>
                <span>{t.text}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  {col !== 'done' && <button className="btn btn-sm" onClick={() => save(tasks.map((x) => x.id === t.id ? { ...x, col: col === 'todo' ? 'doing' : 'done' } : x))}>→</button>}
                  <button className="btn btn-sm" onClick={() => save(tasks.filter((x) => x.id !== t.id))}>×</button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

function NoteTool() {
  const [text, setText] = useState(() => localStorage.getItem('mwu_note') || '# Scratchpad\nYour notes auto-save locally in your browser.');
  const update = (v: string) => { setText(v); localStorage.setItem('mwu_note', v); };
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }));
    a.download = 'notes.md'; a.click();
  };
  return (
    <>
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <span className="status-msg" style={{ margin: 0 }}>Auto-saved locally ({text.length} chars)</span>
        <button className="btn btn-primary btn-sm" onClick={download}>Export .md</button>
      </div>
      <textarea className="code-area" style={{ minHeight: 280, marginTop: 10 }} value={text} onChange={(e) => update(e.target.value)} />
    </>
  );
}

function HabitTool() {
  const [days, setDays] = useState<boolean[]>(() => {
    try { return JSON.parse(localStorage.getItem('mwu_habit') || 'null') || Array(28).fill(false); }
    catch { return Array(28).fill(false); }
  });
  const toggle = (i: number) => {
    const n = [...days]; n[i] = !n[i]; setDays(n); localStorage.setItem('mwu_habit', JSON.stringify(n));
  };
  const count = days.filter(Boolean).length;
  return (
    <>
      <div className="stat-row">
        <div className="stat-card"><div className="stat-label">Completed (28 Days)</div><div className="stat-val">{count} / 28</div></div>
        <div className="stat-card"><div className="stat-label">Consistency</div><div className="stat-val">{Math.round((count / 28) * 100)}%</div></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginTop: 14 }}>
        {days.map((done, i) => (
          <button key={i} onClick={() => toggle(i)} className="btn" style={{ height: 48, background: done ? 'var(--accent)' : undefined, color: done ? '#fff' : undefined }}>
            Day {i + 1}
          </button>
        ))}
      </div>
    </>
  );
}

function WheelTool() {
  const [raw, setRaw] = useState('Pizza\nSushi\nTacos\nRamen\nSalad\nPho');
  const [winner, setWinner] = useState('');
  const [angle, setAngle] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const items = raw.split('\n').map((s) => s.trim()).filter(Boolean);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !items.length) return;
    const ctx = c.getContext('2d')!;
    const cx = 140; const cy = 140; const r = 130;
    ctx.clearRect(0, 0, 280, 280);
    const colors = ['#0284c7', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#ef4444'];
    const slice = (Math.PI * 2) / items.length;
    items.forEach((label, i) => {
      const a0 = angle + i * slice;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a0 + slice); ctx.closePath();
      ctx.fillStyle = colors[i % colors.length]; ctx.fill();
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a0 + slice / 2);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'right';
      ctx.fillText(label.slice(0, 14), r - 12, 5); ctx.restore();
    });
  }, [raw, angle]);

  const spin = () => {
    if (!items.length) return;
    const pick = Math.floor(Math.random() * items.length);
    setAngle((a) => a + Math.PI * 6 + Math.random() * Math.PI * 2);
    setWinner(items[pick]);
  };

  return (
    <div className="split">
      <div>
        <textarea className="code-area" style={{ minHeight: 160 }} value={raw} onChange={(e) => setRaw(e.target.value)} />
        <button className="btn btn-primary" style={{ marginTop: 10 }} onClick={spin}>Spin the Wheel!</button>
        {winner && <div className="stat-card" style={{ marginTop: 10 }}><div className="stat-label">Winner</div><div className="stat-val">{winner}</div></div>}
      </div>
      <div style={{ display: 'grid', placeItems: 'center' }}>
        <canvas ref={canvasRef} width={280} height={280} />
      </div>
    </div>
  );
}

function DiceTool() {
  const [res, setRes] = useState('Click a die to roll');
  const roll = (sides: number) => {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    setRes(`d${sides} → ${(arr[0] % sides) + 1}`);
  };
  return (
    <>
      <div className="toolbar">
        {[4, 6, 8, 10, 12, 20, 100].map((s) => <button key={s} className="btn btn-primary" onClick={() => roll(s)}>Roll d{s}</button>)}
        <button className="btn" onClick={() => { const b = new Uint8Array(1); crypto.getRandomValues(b); setRes(b[0] % 2 ? 'Coin → HEADS' : 'Coin → TAILS'); }}>Flip Coin</button>
      </div>
      <div className="stat-card" style={{ marginTop: 14, textAlign: 'center' }}>
        <div className="stat-val" style={{ fontSize: 34 }}>{res}</div>
      </div>
    </>
  );
}

const SAMPLE = 'The quick brown fox jumps over the lazy dog while building fast local browser utilities with zero latency and total privacy.';
function TypeTool() {
  const [typed, setTyped] = useState('');
  const [start, setStart] = useState<number | null>(null);
  const onChange = (v: string) => {
    if (!start && v.length) setStart(performance.now());
    setTyped(v);
  };
  const elapsedMin = start ? Math.max(0.01, (performance.now() - start) / 60000) : 0;
  const wpm = elapsedMin ? Math.round((typed.length / 5) / elapsedMin) : 0;
  let correct = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === SAMPLE[i]) correct++;
  const acc = typed.length ? Math.round((correct / typed.length) * 100) : 100;

  return (
    <>
      <div className="stat-card" style={{ fontSize: 16, lineHeight: 1.7, marginBottom: 10 }}>{SAMPLE}</div>
      <textarea className="code-area" style={{ minHeight: 90 }} value={typed} onChange={(e) => onChange(e.target.value)} placeholder="Start typing the sentence above..." />
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Speed</div><div className="stat-val">{wpm} WPM</div></div>
        <div className="stat-card"><div className="stat-label">Accuracy</div><div className="stat-val">{acc}%</div></div>
        <button className="btn" onClick={() => { setTyped(''); setStart(null); }}>Reset</button>
      </div>
    </>
  );
}

function BmiTool() {
  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(175);
  const [age, setAge] = useState(30);
  const bmi = height > 0 ? weight / ((height / 100) ** 2) : 0;
  const cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
  const bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  const water = (weight * 0.033).toFixed(1);

  return (
    <>
      <div className="toolbar">
        <label>Weight (kg): <input className="input" type="number" value={weight} onChange={(e) => setWeight(Number(e.target.value))} style={{ width: 90 }} /></label>
        <label>Height (cm): <input className="input" type="number" value={height} onChange={(e) => setHeight(Number(e.target.value))} style={{ width: 90 }} /></label>
        <label>Age: <input className="input" type="number" value={age} onChange={(e) => setAge(Number(e.target.value))} style={{ width: 80 }} /></label>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">BMI</div><div className="stat-val">{bmi.toFixed(1)} ({cat})</div></div>
        <div className="stat-card"><div className="stat-label">BMR (Mifflin)</div><div className="stat-val">{Math.round(bmr)} kcal</div></div>
        <div className="stat-card"><div className="stat-label">Daily Water</div><div className="stat-val">{water} L</div></div>
      </div>
    </>
  );
}

function AgeTool() {
  const [dob, setDob] = useState('1995-06-15');
  const d = new Date(dob);
  const now = new Date();
  const valid = !Number.isNaN(d.getTime());
  const days = valid ? Math.floor((now.getTime() - d.getTime()) / 86400000) : 0;
  const years = Math.floor(days / 365.2425);
  const nextBday = valid ? new Date(now.getFullYear() + (new Date(now.getFullYear(), d.getMonth(), d.getDate()) < now ? 1 : 0), d.getMonth(), d.getDate()) : now;
  const daysToBday = valid ? Math.ceil((nextBday.getTime() - now.getTime()) / 86400000) : 0;

  return (
    <>
      <div className="toolbar">
        <label>Date of Birth: <input className="input" type="date" value={dob} onChange={(e) => setDob(e.target.value)} /></label>
      </div>
      {valid && (
        <div className="stat-row" style={{ marginTop: 12 }}>
          <div className="stat-card"><div className="stat-label">Age</div><div className="stat-val">{years} years</div></div>
          <div className="stat-card"><div className="stat-label">Total Days Lived</div><div className="stat-val">{days.toLocaleString()}</div></div>
          <div className="stat-card"><div className="stat-label">Next Birthday In</div><div className="stat-val">{daysToBday} days</div></div>
        </div>
      )}
    </>
  );
}

export default function LifePack({ slug }: { slug: string }) {
  switch (slug) {
    case 'pomo': return <PomoTool />;
    case 'timer': return <TimerTool />;
    case 'todo': return <TodoTool />;
    case 'note': return <NoteTool />;
    case 'habit': return <HabitTool />;
    case 'wheel': return <WheelTool />;
    case 'dice': return <DiceTool />;
    case 'type': return <TypeTool />;
    case 'bmi': return <BmiTool />;
    case 'age': return <AgeTool />;
    default: return <p className="status-msg">Tool not found.</p>;
  }
}
