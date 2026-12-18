import { useEffect, useRef, useState } from 'react';

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
function freqToNote(hz: number): string {
  if (hz < 20 || hz > 20000) return '—';
  const midi = Math.round(12 * Math.log2(hz / 440) + 69);
  return `${NOTES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
}

export default function FftTool() {
  const [micOn, setMicOn] = useState(false);
  const [fftSize, setFftSize] = useState(2048);
  const [peakHz, setPeakHz] = useState('— Hz');
  const [note, setNote] = useState('—');
  const [mag, setMag] = useState('— dB');
  const [sr, setSr] = useState('—');
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<{ text: string; err?: boolean }>({ text: '' });

  const specRef = useRef<HTMLCanvasElement>(null);
  const fallRef = useRef<HTMLCanvasElement>(null);
  const audioElRef = useRef<HTMLAudioElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef(0);

  const stop = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
    analyserRef.current = null;
    setMicOn(false);
  };

  const runLoop = () => {
    const analyser = analyserRef.current;
    const audioCtx = ctxRef.current;
    if (!analyser || !audioCtx) return;
    const bins = analyser.frequencyBinCount;
    const data = new Uint8Array(bins);
    const rate = audioCtx.sampleRate;
    setSr(`${(rate / 1000).toFixed(1)} kHz`);

    const draw = () => {
      if (!analyserRef.current) return;
      analyserRef.current.getByteFrequencyData(data);

      let maxVal = 0;
      let maxIdx = 0;
      for (let i = 1; i < bins; i++) {
        if (data[i] > maxVal) {
          maxVal = data[i];
          maxIdx = i;
        }
      }
      const hz = (maxIdx * rate) / (bins * 2);
      setPeakHz(maxVal > 10 ? `${hz.toFixed(1)} Hz` : '— Hz');
      setNote(maxVal > 10 ? freqToNote(hz) : '—');
      setMag(maxVal > 0 ? `${((maxVal / 255) * 100 - 100).toFixed(0)} dB` : '— dB');

      const sc = specRef.current;
      const fc = fallRef.current;
      const barCount = Math.min(bins, 240);

      if (sc) {
        const sCtx = sc.getContext('2d')!;
        const w = sc.width;
        const h = sc.height;
        sCtx.fillStyle = '#0f172a';
        sCtx.fillRect(0, 0, w, h);
        const bw = w / barCount;
        for (let i = 0; i < barCount; i++) {
          const idx = Math.floor((i / barCount) * (bins * 0.75));
          const v = data[idx] / 255;
          const bh = v * (h - 24);
          sCtx.fillStyle = `hsl(${200 - v * 160}, 90%, 56%)`;
          sCtx.fillRect(i * bw, h - 18 - bh, Math.max(1, bw - 1), bh);
        }
        sCtx.fillStyle = '#94a3b8';
        sCtx.font = '11px monospace';
        const maxHz = (rate / 2) * 0.75;
        for (let k = 0; k <= 5; k++) {
          const x = (k / 5) * (w - 40) + 4;
          const val = (k / 5) * maxHz;
          sCtx.fillText(val >= 1000 ? `${(val / 1000).toFixed(1)}k` : `${Math.round(val)}Hz`, x, h - 4);
        }
      }

      if (fc) {
        const fCtx = fc.getContext('2d')!;
        const fw = fc.width;
        const fh = fc.height;
        fCtx.drawImage(fc, 0, 0, fw, fh - 2, 0, 2, fw, fh - 2);
        for (let i = 0; i < barCount; i++) {
          const idx = Math.floor((i / barCount) * (bins * 0.75));
          const v = data[idx] / 255;
          fCtx.fillStyle = `hsl(${240 - v * 210}, 95%, ${Math.round(v * 58)}%)`;
          fCtx.fillRect(i * (fw / barCount), 0, Math.ceil(fw / barCount), 2);
        }
      }

      rafRef.current = requestAnimationFrame(draw);
    };
    draw();
  };

  useEffect(() => {
    if (analyserRef.current) analyserRef.current.fftSize = fftSize;
  }, [fftSize]);

  useEffect(() => () => stop(), []);
  useEffect(() => () => { if (fileUrl) URL.revokeObjectURL(fileUrl); }, [fileUrl]);

  const toggleMic = async () => {
    if (micOn) {
      stop();
      return;
    }
    stop();
    setFileUrl(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const audioCtx = new AudioContext();
      ctxRef.current = audioCtx;
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = fftSize;
      analyser.smoothingTimeConstant = 0.75;
      analyserRef.current = analyser;
      audioCtx.createMediaStreamSource(stream).connect(analyser);
      setMicOn(true);
      setStatus({ text: 'Analyzing live microphone input locally.' });
      runLoop();
    } catch (e) {
      setStatus({ text: `Mic error: ${(e as Error).message}`, err: true });
    }
  };

  return (
    <>
      <div className="toolbar">
        <button type="button" className={`btn ${micOn ? 'btn-danger' : 'btn-primary'}`} onClick={toggleMic}>
          {micOn ? 'Stop Live Mic' : 'Start Live Mic'}
        </button>
        <label className="btn" style={{ cursor: 'pointer' }}>
          Open Local Audio File
          <input
            type="file"
            accept="audio/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              stop();
              setFileUrl(URL.createObjectURL(f));
              setStatus({ text: `Loaded local file: ${f.name} — press Play to analyze.` });
            }}
          />
        </label>
        <select className="lang-select" aria-label="FFT Size" value={fftSize} onChange={(e) => setFftSize(Number(e.target.value))}>
          {[512, 1024, 2048, 4096, 8192].map((n) => (
            <option key={n} value={n}>FFT {n}</option>
          ))}
        </select>
        <button
          type="button"
          className="btn"
          onClick={() => {
            if (!specRef.current) return;
            const a = document.createElement('a');
            a.href = specRef.current.toDataURL('image/png');
            a.download = 'spectrum-fft.png';
            a.click();
          }}
        >
          Export PNG
        </button>
      </div>

      <div className="stat-row">
        <div className="stat-card"><div className="stat-label">Peak Frequency</div><div className="stat-val">{peakHz}</div></div>
        <div className="stat-card"><div className="stat-label">Musical Note</div><div className="stat-val">{note}</div></div>
        <div className="stat-card"><div className="stat-label">Peak Magnitude</div><div className="stat-val">{mag}</div></div>
        <div className="stat-card"><div className="stat-label">Sample Rate</div><div className="stat-val">{sr}</div></div>
      </div>

      {fileUrl && (
        <div style={{ marginBottom: 12 }}>
          <audio
            ref={audioElRef}
            controls
            src={fileUrl}
            style={{ width: '100%' }}
            onPlay={() => {
              if (!ctxRef.current && audioElRef.current) {
                const audioCtx = new AudioContext();
                ctxRef.current = audioCtx;
                const analyser = audioCtx.createAnalyser();
                analyser.fftSize = fftSize;
                analyserRef.current = analyser;
                const src = audioCtx.createMediaElementSource(audioElRef.current);
                src.connect(analyser);
                analyser.connect(audioCtx.destination);
                runLoop();
              } else if (ctxRef.current?.state === 'suspended') {
                void ctxRef.current.resume();
              }
            }}
          />
        </div>
      )}

      <canvas ref={specRef} className="viz-canvas" width={960} height={240} />
      <div style={{ marginTop: 10, fontSize: 12, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em' }}>
        Waterfall Spectrogram
      </div>
      <canvas ref={fallRef} className="viz-canvas" width={960} height={160} style={{ height: 160, marginTop: 6 }} />
      <p className={`status-msg ${status.err ? 'status-err' : status.text ? 'status-ok' : ''}`}>{status.text}</p>
    </>
  );
}
