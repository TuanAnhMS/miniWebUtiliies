import { useMemo, useState } from 'react';

type PresetId = 'compress' | 'trim' | 'resize' | 'audio' | 'gif' | 'mute';

const PRESETS: { id: PresetId; label: string }[] = [
  { id: 'compress', label: 'Compress MP4' },
  { id: 'trim', label: 'Trim / Cut Clip' },
  { id: 'resize', label: 'Resize / Scale' },
  { id: 'audio', label: 'Extract Audio' },
  { id: 'gif', label: 'Video → GIF' },
  { id: 'mute', label: 'Remove Audio' },
];

export default function FfmpegTool() {
  const [preset, setPreset] = useState<PresetId>('compress');
  const [inFile, setInFile] = useState('input.mp4');
  const [outFile, setOutFile] = useState('compressed.mp4');
  const [codec, setCodec] = useState('libx264');
  const [crf, setCrf] = useState('23');
  const [scale, setScale] = useState('');
  const [ss, setSs] = useState('');
  const [to, setTo] = useState('');
  const [ab, setAb] = useState('aac:128k');
  const [copied, setCopied] = useState(false);

  const applyPreset = (p: PresetId) => {
    setPreset(p);
    setCopied(false);
    if (p === 'compress') { setCodec('libx264'); setCrf('24'); setScale(''); setOutFile('compressed.mp4'); }
    else if (p === 'trim') { setCodec('copy'); setSs((v) => v || '00:00:05'); setTo((v) => v || '00:00:25'); setOutFile('trimmed.mp4'); }
    else if (p === 'resize') { setCodec('libx264'); setScale('1280:-2'); setOutFile('resized_720p.mp4'); }
    else if (p === 'audio') { setAb('libmp3lame:192k'); setOutFile('audio.mp3'); }
    else if (p === 'gif') { setScale('640:-2'); setOutFile('clip.gif'); }
    else if (p === 'mute') { setOutFile('muted.mp4'); }
  };

  const cmd = useMemo(() => {
    const q = (s: string) => (/\s/.test(s) ? `"${s}"` : s || 'input.mp4');
    const parts: string[] = ['ffmpeg'];
    if (ss.trim()) parts.push('-ss', ss.trim());
    if (to.trim()) parts.push('-to', to.trim());
    parts.push('-i', q(inFile.trim()));

    if (preset === 'gif') {
      const w = (scale || '640:-1').replace('-2', '-1');
      parts.push('-vf', `"fps=12,scale=${w}:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse"`, '-loop', '0');
    } else if (preset === 'audio') {
      const [ac, br] = ab.split(':');
      parts.push('-vn', '-c:a', ac);
      if (br) parts.push('-b:a', br);
    } else if (preset === 'mute') {
      parts.push('-c:v', 'copy', '-an');
    } else {
      if (scale && codec !== 'copy') parts.push('-vf', `scale=${scale}`);
      parts.push('-c:v', codec);
      if (codec !== 'copy') {
        parts.push('-crf', crf);
        if (codec === 'libx264' || codec === 'libx265') parts.push('-preset', 'medium');
        parts.push('-movflags', '+faststart');
        const [ac, br] = ab.split(':');
        parts.push('-c:a', ac);
        if (br) parts.push('-b:a', br);
      } else {
        parts.push('-c:a', 'copy');
      }
    }
    parts.push(q(outFile.trim()));
    return parts.join(' ');
  }, [preset, inFile, outFile, codec, crf, scale, ss, to, ab]);

  return (
    <>
      <div className="toolbar">
        {PRESETS.map((p) => (
          <button key={p.id} type="button" className={`btn ${preset === p.id ? 'active' : ''}`} onClick={() => applyPreset(p.id)}>
            {p.label}
          </button>
        ))}
      </div>

      <div className="field-grid">
        <div className="field"><label htmlFor="ff-in">Input File</label><input id="ff-in" value={inFile} onChange={(e) => setInFile(e.target.value)} /></div>
        <div className="field"><label htmlFor="ff-out">Output File</label><input id="ff-out" value={outFile} onChange={(e) => setOutFile(e.target.value)} /></div>
        <div className="field">
          <label htmlFor="ff-codec">Video Codec</label>
          <select id="ff-codec" value={codec} onChange={(e) => setCodec(e.target.value)}>
            <option value="libx264">H.264 (libx264 — universal)</option>
            <option value="libx265">H.265 / HEVC (libx265 — smaller)</option>
            <option value="libaom-av1">AV1 (libaom-av1 — smallest)</option>
            <option value="copy">Stream Copy (no re-encode)</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="ff-crf">Quality CRF: {crf}</label>
          <input id="ff-crf" type="range" min={16} max={36} value={crf} onChange={(e) => setCrf(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="ff-scale">Resolution</label>
          <select id="ff-scale" value={scale} onChange={(e) => setScale(e.target.value)}>
            <option value="">Original</option>
            <option value="1920:-2">1080p (1920w)</option>
            <option value="1280:-2">720p (1280w)</option>
            <option value="854:-2">480p (854w)</option>
            <option value="640:-2">640px wide (GIF)</option>
          </select>
        </div>
        <div className="field"><label htmlFor="ff-ss">Start Time (-ss)</label><input id="ff-ss" placeholder="00:00:10" value={ss} onChange={(e) => setSs(e.target.value)} /></div>
        <div className="field"><label htmlFor="ff-to">End Time (-to)</label><input id="ff-to" placeholder="00:00:35" value={to} onChange={(e) => setTo(e.target.value)} /></div>
        <div className="field">
          <label htmlFor="ff-ab">Audio Format / Bitrate</label>
          <select id="ff-ab" value={ab} onChange={(e) => setAb(e.target.value)}>
            <option value="aac:128k">AAC 128 kbps</option>
            <option value="aac:192k">AAC 192 kbps</option>
            <option value="libmp3lame:192k">MP3 192 kbps</option>
            <option value="libmp3lame:320k">MP3 320 kbps</option>
            <option value="pcm_s16le:">WAV (Uncompressed PCM)</option>
            <option value="flac:">FLAC (Lossless)</option>
          </select>
        </div>
      </div>

      <div className="field" style={{ marginBottom: 12 }}>
        <label>Generated FFmpeg Command</label>
        <pre className="cmd-box">{cmd}</pre>
      </div>

      <div className="toolbar">
        <button
          type="button"
          className="btn btn-primary"
          onClick={async () => {
            await navigator.clipboard.writeText(cmd);
            setCopied(true);
          }}
        >
          Copy Command
        </button>
      </div>
      <p className="status-msg status-ok">{copied ? 'FFmpeg command copied to clipboard!' : ''}</p>
    </>
  );
}
