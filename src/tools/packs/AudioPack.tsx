import { useEffect, useRef, useState } from 'react';

function encodeWav(buf: AudioBuffer, startSec: number, endSec: number): Blob {
  const sr = buf.sampleRate;
  const s0 = Math.max(0, Math.floor(startSec * sr));
  const s1 = Math.min(buf.length, Math.floor(endSec * sr));
  const len = Math.max(1, s1 - s0);
  const ch = buf.numberOfChannels;
  const out = new ArrayBuffer(44 + len * ch * 2);
  const view = new DataView(out);
  const writeStr = (o: number, s: string) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
  writeStr(0, 'RIFF'); view.setUint32(4, 36 + len * ch * 2, true); writeStr(8, 'WAVE');
  writeStr(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, ch, true);
  view.setUint32(24, sr, true); view.setUint32(28, sr * ch * 2, true); view.setUint16(32, ch * 2, true); view.setUint16(34, 16, true);
  writeStr(36, 'data'); view.setUint32(40, len * ch * 2, true);
  let off = 44;
  for (let i = s0; i < s0 + len; i++) {
    for (let c = 0; c < ch; c++) {
      const sample = Math.max(-1, Math.min(1, buf.getChannelData(c)[i] ?? 0));
      view.setInt16(off, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      off += 2;
    }
  }
  return new Blob([out], { type: 'audio/wav' });
}

function RecTool() {
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState('');
  const [err, setErr] = useState('');
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const start = async (mode: 'screen' | 'cam') => {
    setErr('');
    try {
      const stream = mode === 'screen'
        ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
        : await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      chunksRef.current = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setUrl(URL.createObjectURL(blob));
        setRecording(false);
      };
      recRef.current = mr;
      mr.start();
      setRecording(true);
    } catch (e) { setErr(String(e)); }
  };

  return (
    <>
      <div className="toolbar">
        {!recording ? (
          <>
            <button className="btn btn-primary" onClick={() => start('screen')}>Record Screen</button>
            <button className="btn" onClick={() => start('cam')}>Record Webcam</button>
          </>
        ) : (
          <button className="btn btn-primary" onClick={() => recRef.current?.stop()}>Stop Recording</button>
        )}
        {url && <a className="btn" href={url} download="recording.webm">Download WebM</a>}
      </div>
      {err && <p className="status-msg">{err}</p>}
      {url && <video src={url} controls style={{ width: '100%', maxHeight: 380, marginTop: 12, borderRadius: 10 }} />}
    </>
  );
}

function TrimTool() {
  const [buf, setBuf] = useState<AudioBuffer | null>(null);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(5);
  const [outUrl, setOutUrl] = useState('');

  const onFile = async (f?: File) => {
    if (!f) return;
    const ctx = new AudioContext();
    const decoded = await ctx.decodeAudioData(await f.arrayBuffer());
    setBuf(decoded); setStart(0); setEnd(Number(decoded.duration.toFixed(2)));
    await ctx.close();
  };

  const cut = () => {
    if (!buf) return;
    const wav = encodeWav(buf, start, end);
    setOutUrl(URL.createObjectURL(wav));
  };

  return (
    <>
      <div className="toolbar">
        <input type="file" accept="audio/*" onChange={(e) => onFile(e.target.files?.[0])} />
        {buf && (
          <>
            <label>Start (s): <input className="input" style={{ width: 90 }} type="number" step={0.1} min={0} max={buf.duration} value={start} onChange={(e) => setStart(Number(e.target.value))} /></label>
            <label>End (s): <input className="input" style={{ width: 90 }} type="number" step={0.1} min={0} max={buf.duration} value={end} onChange={(e) => setEnd(Number(e.target.value))} /></label>
            <button className="btn btn-primary" onClick={cut}>Trim & Export WAV</button>
          </>
        )}
      </div>
      {buf && <p className="status-msg">Loaded {buf.duration.toFixed(2)}s · {buf.sampleRate} Hz · {buf.numberOfChannels}ch</p>}
      {outUrl && (
        <div style={{ marginTop: 12 }}>
          <audio src={outUrl} controls style={{ width: '100%' }} />
          <a className="btn btn-sm" style={{ marginTop: 8, display: 'inline-block' }} href={outUrl} download="trimmed.wav">Download WAV</a>
        </div>
      )}
    </>
  );
}

function BpmTool() {
  const [taps, setTaps] = useState<number[]>([]);
  const tap = () => {
    const now = performance.now();
    setTaps((prev) => (prev.length && now - prev[prev.length - 1] > 2500 ? [now] : [...prev.slice(-11), now]));
  };
  let bpm = 0;
  if (taps.length >= 2) {
    const diffs = taps.slice(1).map((t, i) => t - taps[i]);
    bpm = Math.round(60000 / (diffs.reduce((a, b) => a + b, 0) / diffs.length));
  }
  const quarterMs = bpm ? (60000 / bpm) : 0;

  return (
    <>
      <div className="toolbar">
        <button className="btn btn-primary" style={{ padding: '16px 32px', fontSize: 18 }} onClick={tap}>TAP BEAT</button>
        <button className="btn" onClick={() => setTaps([])}>Reset</button>
      </div>
      <div className="stat-row" style={{ marginTop: 14 }}>
        <div className="stat-card"><div className="stat-label">BPM</div><div className="stat-val">{bpm || '—'}</div></div>
        <div className="stat-card"><div className="stat-label">1/4 Note</div><div className="stat-val">{quarterMs ? `${quarterMs.toFixed(1)} ms` : '—'}</div></div>
        <div className="stat-card"><div className="stat-label">1/8 Note</div><div className="stat-val">{quarterMs ? `${(quarterMs / 2).toFixed(1)} ms` : '—'}</div></div>
        <div className="stat-card"><div className="stat-label">1/16 Note</div><div className="stat-val">{quarterMs ? `${(quarterMs / 4).toFixed(1)} ms` : '—'}</div></div>
      </div>
    </>
  );
}

function MetroTool() {
  const [bpm, setBpm] = useState(120);
  const [beats, setBeats] = useState(4);
  const [playing, setPlaying] = useState(false);
  const [curBeat, setCurBeat] = useState(0);
  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!playing) return;
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    let b = 0;
    const tick = () => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = b === 0 ? 1100 : 760;
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
      osc.connect(gain).connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.07);
      setCurBeat(b + 1);
      b = (b + 1) % beats;
    };
    tick();
    const id = window.setInterval(tick, Math.round(60000 / bpm));
    return () => { window.clearInterval(id); ctx.close(); };
  }, [playing, bpm, beats]);

  return (
    <>
      <div className="toolbar">
        <button className="btn btn-primary" onClick={() => setPlaying(!playing)}>{playing ? 'Stop' : 'Start Metronome'}</button>
        <label>BPM: <strong>{bpm}</strong> <input type="range" min={40} max={220} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} /></label>
        <select className="select" value={beats} onChange={(e) => setBeats(Number(e.target.value))}>
          <option value={3}>3/4 Time</option>
          <option value={4}>4/4 Time</option>
          <option value={6}>6/8 Time</option>
        </select>
      </div>
      <div className="toolbar" style={{ marginTop: 16 }}>
        {Array.from({ length: beats }, (_, i) => (
          <div key={i} className="stat-card" style={{ width: 52, textAlign: 'center', background: curBeat === i + 1 && playing ? 'var(--accent)' : undefined, color: curBeat === i + 1 && playing ? '#fff' : undefined }}>
            {i + 1}
          </div>
        ))}
      </div>
    </>
  );
}

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
function detectPitch(buf: Float32Array, sr: number): number {
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  if (Math.sqrt(rms / buf.length) < 0.015) return -1;
  let bestOff = -1; let bestCorr = 0;
  const minOff = Math.floor(sr / 1000); const maxOff = Math.floor(sr / 60);
  for (let off = minOff; off < maxOff && off < buf.length / 2; off++) {
    let corr = 0;
    for (let i = 0; i < buf.length / 2; i++) corr += buf[i] * buf[i + off];
    if (corr > bestCorr) { bestCorr = corr; bestOff = off; }
  }
  return bestOff > 0 ? sr / bestOff : -1;
}

function TunerTool() {
  const [active, setActive] = useState(false);
  const [freq, setFreq] = useState(0);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!active) return;
    let raf = 0; let stream: MediaStream | null = null; let ctx: AudioContext | null = null;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        ctx = new AudioContext();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        ctx.createMediaStreamSource(stream).connect(analyser);
        const buf = new Float32Array(analyser.fftSize);
        const loop = () => {
          analyser.getFloatTimeDomainData(buf);
          const f = detectPitch(buf, ctx!.sampleRate);
          if (f > 50 && f < 1200) setFreq(f);
          raf = requestAnimationFrame(loop);
        };
        loop();
      } catch (e) { setErr(String(e)); setActive(false); }
    })();
    return () => { cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()); ctx?.close(); };
  }, [active]);

  const midi = freq ? Math.round(69 + 12 * Math.log2(freq / 440)) : 0;
  const noteName = freq ? `${NOTES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}` : '—';
  const target = freq ? 440 * Math.pow(2, (midi - 69) / 12) : 0;
  const cents = freq ? Math.round(1200 * Math.log2(freq / target)) : 0;

  return (
    <>
      <button className="btn btn-primary" onClick={() => setActive(!active)}>{active ? 'Stop Mic Tuner' : 'Start Mic Tuner'}</button>
      {err && <p className="status-msg">{err}</p>}
      <div className="stat-row" style={{ marginTop: 14 }}>
        <div className="stat-card"><div className="stat-label">Note</div><div className="stat-val">{noteName}</div></div>
        <div className="stat-card"><div className="stat-label">Frequency</div><div className="stat-val">{freq ? `${freq.toFixed(1)} Hz` : '—'}</div></div>
        <div className="stat-card"><div className="stat-label">Cents</div><div className="stat-val">{freq ? `${cents > 0 ? '+' : ''}${cents}¢` : '—'}</div></div>
      </div>
    </>
  );
}

function PitchTool() {
  const [url, setUrl] = useState('');
  const [rate, setRate] = useState(1);
  const [preserve, setPreserve] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const a = audioRef.current as (HTMLAudioElement & { preservesPitch?: boolean }) | null;
    if (!a) return;
    a.playbackRate = rate;
    if ('preservesPitch' in a) a.preservesPitch = preserve;
  }, [rate, preserve, url]);

  return (
    <>
      <div className="toolbar">
        <input type="file" accept="audio/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setUrl(URL.createObjectURL(f)); }} />
        <label>Speed {rate.toFixed(2)}× <input type="range" min={0.5} max={2} step={0.05} value={rate} onChange={(e) => setRate(Number(e.target.value))} /></label>
        <label><input type="checkbox" checked={preserve} onChange={(e) => setPreserve(e.target.checked)} /> Preserve Pitch</label>
      </div>
      {url && <audio ref={audioRef} src={url} controls style={{ width: '100%', marginTop: 12 }} />}
    </>
  );
}

function DbTool() {
  const [db, setDb] = useState(6);
  const [dist, setDist] = useState(10);
  return (
    <>
      <div className="toolbar">
        <label>Decibels (dB): <input className="input" type="number" value={db} onChange={(e) => setDb(Number(e.target.value))} style={{ width: 110 }} /></label>
        <label>Distance (m): <input className="input" type="number" value={dist} onChange={(e) => setDist(Number(e.target.value))} style={{ width: 110 }} /></label>
      </div>
      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat-card"><div className="stat-label">Voltage / Amplitude Ratio</div><div className="stat-val">{Math.pow(10, db / 20).toFixed(4)}×</div></div>
        <div className="stat-card"><div className="stat-label">Power Ratio</div><div className="stat-val">{Math.pow(10, db / 10).toFixed(4)}×</div></div>
        <div className="stat-card"><div className="stat-label">Acoustic Delay (343 m/s)</div><div className="stat-val">{((dist / 343) * 1000).toFixed(2)} ms</div></div>
      </div>
    </>
  );
}

function PianoTool() {
  const ctxRef = useRef<AudioContext | null>(null);
  const keys = [
    { n: 'C4', f: 261.63 }, { n: 'C#4', f: 277.18, b: true }, { n: 'D4', f: 293.66 }, { n: 'D#4', f: 311.13, b: true },
    { n: 'E4', f: 329.63 }, { n: 'F4', f: 349.23 }, { n: 'F#4', f: 369.99, b: true }, { n: 'G4', f: 392.0 },
    { n: 'G#4', f: 415.3, b: true }, { n: 'A4', f: 440.0 }, { n: 'A#4', f: 466.16, b: true }, { n: 'B4', f: 493.88 }, { n: 'C5', f: 523.25 },
  ];
  const play = (freq: number) => {
    if (!ctxRef.current) ctxRef.current = new AudioContext();
    const ctx = ctxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.62);
  };
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {keys.map((k) => (
        <button key={k.n} onMouseDown={() => play(k.f)} className="btn" style={{ height: 110, minWidth: 46, background: k.b ? '#0f172a' : '#fff', color: k.b ? '#fff' : '#0f172a', border: '1px solid var(--border)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 10 }}>
          {k.n}
        </button>
      ))}
    </div>
  );
}

function VThumbTool() {
  const [url, setUrl] = useState('');
  const [snap, setSnap] = useState('');
  const vidRef = useRef<HTMLVideoElement>(null);

  const capture = () => {
    const v = vidRef.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext('2d')?.drawImage(v, 0, 0);
    setSnap(c.toDataURL('image/png'));
  };

  return (
    <>
      <div className="toolbar">
        <input type="file" accept="video/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setUrl(URL.createObjectURL(f)); }} />
        {url && <button className="btn btn-primary" onClick={capture}>Capture Current Frame</button>}
        {snap && <a className="btn" href={snap} download="thumbnail.png">Download PNG</a>}
      </div>
      {url && <video ref={vidRef} src={url} controls style={{ width: '100%', maxHeight: 340, marginTop: 12, borderRadius: 10 }} />}
      {snap && <img src={snap} alt="Captured frame" style={{ maxWidth: '100%', marginTop: 12, borderRadius: 10 }} />}
    </>
  );
}

function GifTool() {
  const [frames, setFrames] = useState<string[]>([]);
  const [fps, setFps] = useState(4);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (frames.length < 2) return;
    const id = window.setInterval(() => setIdx((i) => (i + 1) % frames.length), Math.round(1000 / fps));
    return () => window.clearInterval(id);
  }, [frames, fps]);

  return (
    <>
      <div className="toolbar">
        <input type="file" accept="image/*" multiple onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          setFrames(files.map((f) => URL.createObjectURL(f)));
          setIdx(0);
        }} />
        <label>FPS: {fps} <input type="range" min={1} max={15} value={fps} onChange={(e) => setFps(Number(e.target.value))} /></label>
      </div>
      {frames.length > 0 && (
        <div style={{ marginTop: 12, textAlign: 'center' }}>
          <img src={frames[idx % frames.length]} alt="Frame preview" style={{ maxWidth: '100%', maxHeight: 340, borderRadius: 10 }} />
          <p className="status-msg">Frame {(idx % frames.length) + 1} / {frames.length} at {fps} FPS</p>
        </div>
      )}
    </>
  );
}

export default function AudioPack({ slug }: { slug: string }) {
  switch (slug) {
    case 'rec': return <RecTool />;
    case 'trim': return <TrimTool />;
    case 'bpm': return <BpmTool />;
    case 'metro': return <MetroTool />;
    case 'tuner': return <TunerTool />;
    case 'pitch': return <PitchTool />;
    case 'db': return <DbTool />;
    case 'piano': return <PianoTool />;
    case 'vthumb': return <VThumbTool />;
    case 'gif': return <GifTool />;
    default: return <p className="status-msg">Tool not found.</p>;
  }
}
