import { useEffect, useRef, useState } from 'react';

type Mode = 'sine' | 'square' | 'triangle' | 'sawtooth' | 'white' | 'pink' | 'brown';

export default function ToneTool() {
  const [mode, setMode] = useState<Mode>('sine');
  const [freq, setFreq] = useState(440);
  const [vol, setVol] = useState(0.2);
  const [playing, setPlaying] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const stop = () => {
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
    oscRef.current = null;
    gainRef.current = null;
    setPlaying(false);
  };

  useEffect(() => () => stop(), []);

  useEffect(() => {
    if (oscRef.current) oscRef.current.frequency.value = freq;
  }, [freq]);

  useEffect(() => {
    if (gainRef.current) gainRef.current.gain.value = vol;
  }, [vol]);

  const start = (targetMode = mode) => {
    stop();
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    gainRef.current = gain;

    if (targetMode === 'white' || targetMode === 'pink' || targetMode === 'brown') {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (targetMode === 'white') data[i] = w * 0.5;
        else if (targetMode === 'pink') {
          b0 = 0.997 * b0 + w * 0.029;
          b1 = 0.985 * b1 + w * 0.032;
          b2 = 0.95 * b2 + w * 0.048;
          data[i] = (b0 + b1 + b2 + w * 0.08) * 1.4;
        } else {
          last = (last + 0.02 * w) / 1.02;
          data[i] = last * 3.2;
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(gain).connect(ctx.destination);
      src.start();
    } else {
      const osc = ctx.createOscillator();
      osc.type = targetMode;
      osc.frequency.value = freq;
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      oscRef.current = osc;
    }
    setPlaying(true);
  };

  return (
    <>
      <div className="toolbar">
        <button type="button" className={`btn ${playing ? 'btn-danger' : 'btn-primary'}`} onClick={() => (playing ? stop() : start())}>
          {playing ? 'Stop Sound' : 'Start Sound'}
        </button>
        {(['sine', 'square', 'triangle', 'sawtooth', 'white', 'pink', 'brown'] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            className={`btn ${mode === m ? 'active' : ''}`}
            onClick={() => {
              setMode(m);
              if (playing) start(m);
            }}
          >
            {m.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="field-grid">
        <div className="field">
          <label htmlFor="tone-hz">Frequency: {freq} Hz</label>
          <input id="tone-hz" type="range" min={20} max={4000} value={freq} onChange={(e) => setFreq(Number(e.target.value))} />
        </div>
        <div className="field">
          <label htmlFor="tone-vol">Volume: {Math.round(vol * 100)}%</label>
          <input id="tone-vol" type="range" min={0.02} max={0.7} step={0.02} value={vol} onChange={(e) => setVol(Number(e.target.value))} />
        </div>
      </div>

      <div className="toolbar">
        {[100, 261.6, 440, 528, 1000].map((hz) => (
          <button key={hz} type="button" className="btn" onClick={() => setFreq(Math.round(hz))}>
            {hz === 261.6 ? 'C4 (262 Hz)' : hz === 440 ? 'A4 (440 Hz)' : `${hz} Hz`}
          </button>
        ))}
      </div>
    </>
  );
}
