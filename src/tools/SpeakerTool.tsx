import { useEffect, useRef, useState } from 'react';

export default function SpeakerTool() {
  const [active, setActive] = useState<string>('');
  const [vol, setVol] = useState(0.25);
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number>(0);

  const stop = () => {
    clearTimeout(timerRef.current);
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
    setActive('');
  };

  useEffect(() => () => stop(), []);

  const playChannel = (label: string, pan: number, freq = 440, dur = 1.5) => {
    stop();
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner();
    osc.type = 'sine';
    osc.frequency.value = freq;
    panner.pan.value = pan;
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.05);
    gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain).connect(panner).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
    setActive(label);
    timerRef.current = window.setTimeout(stop, dur * 1000 + 80);
  };

  const playSweep = () => {
    stop();
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(20, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(20000, ctx.currentTime + 8);
    gain.gain.value = vol;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 8);
    setActive('Frequency Sweep (20 Hz → 20 kHz, 8s)');
    timerRef.current = window.setTimeout(stop, 8100);
  };

  return (
    <>
      <div className="field" style={{ maxWidth: 320, marginBottom: 16 }}>
        <label htmlFor="spk-vol">Safe Volume: {Math.round(vol * 100)}%</label>
        <input id="spk-vol" type="range" min={0.05} max={0.8} step={0.05} value={vol} onChange={(e) => setVol(Number(e.target.value))} />
      </div>

      <div className="toolbar">
        <button type="button" className="btn btn-primary" onClick={() => playChannel('Left Channel (440 Hz)', -1, 440)}>Left Channel (L)</button>
        <button type="button" className="btn btn-primary" onClick={() => playChannel('Center Stereo (440 Hz)', 0, 440)}>Center (L + R)</button>
        <button type="button" className="btn btn-primary" onClick={() => playChannel('Right Channel (523 Hz)', 1, 523.25)}>Right Channel (R)</button>
        <button type="button" className="btn" onClick={() => playChannel('Sub-Bass Check (60 Hz)', 0, 60, 2.5)}>Bass Test (60 Hz)</button>
        <button type="button" className="btn" onClick={playSweep}>20 Hz → 20 kHz Sweep</button>
        {active && <button type="button" className="btn btn-danger" onClick={stop}>Stop</button>}
      </div>

      <p className="status-msg status-ok">{active ? `Playing: ${active}` : 'Click any test button to verify stereo balance and speaker response.'}</p>
    </>
  );
}
