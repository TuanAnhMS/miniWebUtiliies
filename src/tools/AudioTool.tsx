import { useState } from 'react';

function encodeWav(buf: AudioBuffer): Blob {
  const numCh = buf.numberOfChannels;
  const sr = buf.sampleRate;
  const len = buf.length;
  const dataBytes = len * numCh * 2;
  const ab = new ArrayBuffer(44 + dataBytes);
  const v = new DataView(ab);
  const writeStr = (off: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); };
  writeStr(0, 'RIFF');
  v.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, numCh, true);
  v.setUint32(24, sr, true);
  v.setUint32(28, sr * numCh * 2, true);
  v.setUint16(32, numCh * 2, true);
  v.setUint16(34, 16, true);
  writeStr(36, 'data');
  v.setUint32(40, dataBytes, true);

  let off = 44;
  for (let i = 0; i < len; i++) {
    for (let ch = 0; ch < numCh; ch++) {
      const s = Math.max(-1, Math.min(1, buf.getChannelData(ch)[i]));
      v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      off += 2;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}

export default function AudioTool() {
  const [info, setInfo] = useState<{ name: string; sr: number; ch: number; dur: number; buf: AudioBuffer } | null>(null);
  const [targetSr, setTargetSr] = useState(44100);
  const [targetCh, setTargetCh] = useState<1 | 2>(2);
  const [normalize, setNormalize] = useState(false);
  const [status, setStatus] = useState('');

  const load = async (f: File | undefined) => {
    if (!f) return;
    setStatus('Decoding locally...');
    try {
      const ctx = new AudioContext();
      const buf = await ctx.decodeAudioData(await f.arrayBuffer());
      await ctx.close();
      setInfo({ name: f.name, sr: buf.sampleRate, ch: buf.numberOfChannels, dur: buf.duration, buf });
      setTargetSr(buf.sampleRate);
      setTargetCh(buf.numberOfChannels === 1 ? 1 : 2);
      setStatus(`Decoded ${f.name} locally.`);
    } catch (e) {
      setStatus(`Decode error: ${(e as Error).message}`);
    }
  };

  const convert = async () => {
    if (!info) return;
    setStatus('Resampling & encoding WAV...');
    const frameCount = Math.ceil(info.dur * targetSr);
    const offline = new OfflineAudioContext(targetCh, frameCount, targetSr);
    const src = offline.createBufferSource();
    src.buffer = info.buf;
    src.connect(offline.destination);
    src.start();
    const rendered = await offline.startRendering();
    if (normalize) {
      let peak = 0;
      for (let c = 0; c < rendered.numberOfChannels; c++) {
        const d = rendered.getChannelData(c);
        for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
      }
      if (peak > 0.001) {
        const gain = 0.98 / peak;
        for (let c = 0; c < rendered.numberOfChannels; c++) {
          const d = rendered.getChannelData(c);
          for (let i = 0; i < d.length; i++) d[i] *= gain;
        }
      }
    }
    const wav = encodeWav(rendered);
    const u = URL.createObjectURL(wav);
    const a = document.createElement('a');
    a.href = u;
    a.download = `${info.name.replace(/\.[^.]+$/, '')}_${targetSr}Hz_${targetCh === 1 ? 'mono' : 'stereo'}.wav`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
    setStatus(`Exported WAV (${(wav.size / 1024).toFixed(1)} KB, ${targetSr} Hz, ${targetCh} ch).`);
  };

  return (
    <>
      <div className="toolbar">
        <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
          Open Audio File (MP3/WAV/OGG/FLAC)
          <input type="file" accept="audio/*" hidden onChange={(e) => void load(e.target.files?.[0])} />
        </label>
        <button type="button" className="btn btn-primary" disabled={!info} onClick={() => void convert()}>Convert &amp; Download WAV</button>
      </div>

      {info && (
        <div className="stat-row">
          <div className="stat-card"><div className="stat-label">File</div><div className="stat-val" style={{ fontSize: 15 }}>{info.name}</div></div>
          <div className="stat-card"><div className="stat-label">Sample Rate</div><div className="stat-val">{info.sr} Hz</div></div>
          <div className="stat-card"><div className="stat-label">Channels</div><div className="stat-val">{info.ch}</div></div>
          <div className="stat-card"><div className="stat-label">Duration</div><div className="stat-val">{info.dur.toFixed(2)}s</div></div>
        </div>
      )}

      <div className="field-grid">
        <div className="field">
          <label>Target Sample Rate</label>
          <select value={targetSr} onChange={(e) => setTargetSr(Number(e.target.value))}>
            {[8000, 16000, 22050, 44100, 48000].map((r) => <option key={r} value={r}>{r} Hz</option>)}
          </select>
        </div>
        <div className="field">
          <label>Channel Mix</label>
          <select value={targetCh} onChange={(e) => setTargetCh(Number(e.target.value) as 1 | 2)}>
            <option value={1}>Mono (1 ch)</option>
            <option value={2}>Stereo (2 ch)</option>
          </select>
        </div>
        <div className="toolbar" style={{ alignItems: 'end', marginBottom: 0 }}>
          <label className="btn" style={{ gap: 6 }}>
            <input type="checkbox" checked={normalize} onChange={(e) => setNormalize(e.target.checked)} />
            Normalize Peak (-0.2 dBFS)
          </label>
        </div>
      </div>
      <p className="status-msg status-ok">{status}</p>
    </>
  );
}
