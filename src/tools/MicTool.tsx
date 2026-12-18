import { useEffect, useRef, useState } from 'react';

export default function MicTool() {
  const [active, setActive] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState('');
  const [rmsText, setRmsText] = useState('-∞ dBFS');
  const [peakText, setPeakText] = useState('-∞ dBFS');
  const [holdText, setHoldText] = useState('-∞ dBFS');
  const [clipCount, setClipCount] = useState(0);
  const [sampleRate, setSampleRate] = useState('—');
  const [meterPct, setMeterPct] = useState(0);
  const [recording, setRecording] = useState(false);
  const [clipUrl, setClipUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<{ text: string; err?: boolean }>({ text: '' });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef(0);
  const maxHoldRef = useRef(-Infinity);
  const clipRef = useRef(0);
  const recorderRef = useRef<MediaRecorder | null>(null);

  const loadDevices = async () => {
    try {
      const list = await navigator.mediaDevices.enumerateDevices();
      setDevices(list.filter((d) => d.kind === 'audioinput'));
    } catch {}
  };

  const stop = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop();
    recorderRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
    setActive(false);
    setRecording(false);
    setMeterPct(0);
  };

  const start = async (targetDevice = deviceId) => {
    stop();
    setStatus({ text: '' });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          deviceId: targetDevice ? { exact: targetDevice } : undefined,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;
      await loadDevices();

      const audioCtx = new AudioContext();
      ctxRef.current = audioCtx;
      const src = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      src.connect(analyser);

      setSampleRate(`${(audioCtx.sampleRate / 1000).toFixed(1)} kHz`);
      setActive(true);
      setStatus({ text: 'Microphone active — 100% local in your browser.' });

      const buf = new Float32Array(analyser.fftSize);
      const tick = () => {
        analyser.getFloatTimeDomainData(buf);
        let sumSq = 0;
        let peak = 0;
        let clipped = false;
        for (let i = 0; i < buf.length; i++) {
          const v = Math.abs(buf[i]);
          sumSq += v * v;
          if (v > peak) peak = v;
          if (v >= 0.99) clipped = true;
        }
        const rms = Math.sqrt(sumSq / buf.length);
        const rmsDb = rms > 1e-6 ? 20 * Math.log10(rms) : -Infinity;
        const peakDb = peak > 1e-6 ? 20 * Math.log10(peak) : -Infinity;
        if (peakDb > maxHoldRef.current) maxHoldRef.current = peakDb;
        if (clipped) clipRef.current++;

        setRmsText(isFinite(rmsDb) ? `${rmsDb.toFixed(1)} dBFS` : '-∞ dBFS');
        setPeakText(isFinite(peakDb) ? `${peakDb.toFixed(1)} dBFS` : '-∞ dBFS');
        setHoldText(isFinite(maxHoldRef.current) ? `${maxHoldRef.current.toFixed(1)} dBFS` : '-∞ dBFS');
        setClipCount(clipRef.current);
        setMeterPct(isFinite(rmsDb) ? Math.max(0, Math.min(100, ((rmsDb + 60) / 60) * 100)) : 0);

        const canvas = canvasRef.current;
        if (canvas) {
          const g = canvas.getContext('2d')!;
          const w = canvas.width;
          const h = canvas.height;
          g.fillStyle = '#0f172a';
          g.fillRect(0, 0, w, h);
          g.strokeStyle = '#1e293b';
          g.beginPath();
          g.moveTo(0, h / 2);
          g.lineTo(w, h / 2);
          g.stroke();

          g.strokeStyle = clipped ? '#fb7185' : '#38bdf8';
          g.lineWidth = 2;
          g.beginPath();
          const step = w / buf.length;
          for (let i = 0; i < buf.length; i++) {
            const x = i * step;
            const y = h / 2 - buf[i] * (h * 0.44);
            if (i === 0) g.moveTo(x, y);
            else g.lineTo(x, y);
          }
          g.stroke();
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch (e) {
      setStatus({ text: `Microphone error: ${(e as Error).message}`, err: true });
      stop();
    }
  };

  useEffect(() => {
    void loadDevices();
    return () => {
      stop();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (clipUrl) URL.revokeObjectURL(clipUrl);
    };
  }, [clipUrl]);

  const recordTest = () => {
    if (!streamRef.current || typeof MediaRecorder === 'undefined') return;
    const chunks: Blob[] = [];
    const rec = new MediaRecorder(streamRef.current);
    recorderRef.current = rec;
    setRecording(true);
    rec.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    rec.onstop = () => {
      const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
      setClipUrl(URL.createObjectURL(blob));
      setRecording(false);
    };
    rec.start();
    setTimeout(() => {
      if (rec.state === 'recording') rec.stop();
    }, 5000);
  };

  return (
    <>
      <div className="toolbar">
        <button
          type="button"
          className={`btn ${active ? 'btn-danger' : 'btn-primary'}`}
          onClick={() => (active ? stop() : start())}
        >
          {active ? 'Stop Microphone' : 'Start Microphone'}
        </button>
        <select
          className="lang-select"
          aria-label="Microphone device"
          style={{ maxWidth: 260 }}
          value={deviceId}
          onChange={(e) => {
            setDeviceId(e.target.value);
            if (active) void start(e.target.value);
          }}
        >
          <option value="">Default Microphone</option>
          {devices.map((d, i) => (
            <option key={d.deviceId || i} value={d.deviceId}>
              {d.label || `Microphone ${i + 1}`}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="btn"
          onClick={() => {
            maxHoldRef.current = -Infinity;
            clipRef.current = 0;
            setHoldText('-∞ dBFS');
            setClipCount(0);
          }}
        >
          Reset Peaks
        </button>
        <button type="button" className="btn" disabled={!active || recording} onClick={recordTest}>
          {recording ? 'Recording (5s)...' : 'Record 5s Local Test'}
        </button>
      </div>

      <div className="stat-row">
        <div className="stat-card">
          <div className="stat-label">RMS Level</div>
          <div className="stat-val">{rmsText}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Peak Level</div>
          <div className="stat-val">{peakText}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Max Hold</div>
          <div className="stat-val">{holdText}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Clipping</div>
          <div className="stat-val" style={{ color: clipCount > 0 ? 'var(--crit)' : undefined }}>
            {clipCount}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Sample Rate</div>
          <div className="stat-val">{sampleRate}</div>
        </div>
      </div>

      <div className="meter-bar">
        <div className="meter-fill" style={{ width: `${meterPct}%` }} />
      </div>
      <canvas ref={canvasRef} className="viz-canvas" width={960} height={220} />

      {clipUrl && (
        <div style={{ marginTop: 14 }}>
          <audio controls src={clipUrl} style={{ width: '100%' }} />
        </div>
      )}
      <p className={`status-msg ${status.err ? 'status-err' : status.text ? 'status-ok' : ''}`}>{status.text}</p>
    </>
  );
}
