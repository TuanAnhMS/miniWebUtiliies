import { useState } from 'react';

function scanFourCC(bytes: Uint8Array): string[] {
  const known = ['avc1', 'hvc1', 'hev1', 'av01', 'vp09', 'vp08', 'mp4a', 'Opus', 'fLaC', 'ac-3', 'ec-3', 'mp42', 'isom', 'qt  '];
  const text = new TextDecoder('latin1').decode(bytes.subarray(0, Math.min(bytes.length, 512 * 1024)));
  return known.filter((k) => text.includes(k));
}

export default function MediaTool() {
  const [meta, setMeta] = useState<Record<string, string> | null>(null);
  const [status, setStatus] = useState('');

  const inspect = async (f: File | undefined) => {
    if (!f) return;
    setStatus('Inspecting local media headers...');
    const head = new Uint8Array(await f.slice(0, 512 * 1024).arrayBuffer());
    const codecs = scanFourCC(head);
    const url = URL.createObjectURL(f);
    const isVideo = f.type.startsWith('video/') || /\.(mp4|mkv|webm|mov)$/i.test(f.name);

    const dims = await new Promise<{ w: number; h: number; dur: number }>((res) => {
      const el = document.createElement(isVideo ? 'video' : 'audio');
      el.preload = 'metadata';
      el.onloadedmetadata = () => {
        const w = isVideo ? (el as HTMLVideoElement).videoWidth : 0;
        const h = isVideo ? (el as HTMLVideoElement).videoHeight : 0;
        res({ w, h, dur: el.duration || 0 });
      };
      el.onerror = () => res({ w: 0, h: 0, dur: 0 });
      el.src = url;
    });
    URL.revokeObjectURL(url);

    const kbps = dims.dur > 0 ? Math.round((f.size * 8) / dims.dur / 1000) : 0;
    setMeta({
      'File Name': f.name,
      'MIME / Container': f.type || 'Unknown',
      'File Size': `${(f.size / 1048576).toFixed(2)} MB (${f.size.toLocaleString()} bytes)`,
      Duration: dims.dur ? `${dims.dur.toFixed(2)} seconds` : 'Unknown',
      Resolution: dims.w ? `${dims.w} × ${dims.h}` : 'Audio only / Unknown',
      'Average Bitrate': kbps ? `${kbps.toLocaleString()} kbps` : 'Unknown',
      'Detected FourCC / Codecs': codecs.length ? codecs.join(', ') : 'Not found in first 512 KB',
    });
    setStatus('Inspection complete — 100% local, zero upload.');
  };

  return (
    <>
      <div className="toolbar">
        <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
          Select Video / Audio File (MP4, WebM, MOV, MKV, MP3, WAV)
          <input type="file" accept="video/*,audio/*" hidden onChange={(e) => void inspect(e.target.files?.[0])} />
        </label>
      </div>

      {meta && (
        <div className="table-wrap">
          <table className="data-table">
            <tbody>
              {Object.entries(meta).map(([k, v]) => (
                <tr key={k}><th>{k}</th><td><code>{v}</code></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="status-msg status-ok">{status}</p>
    </>
  );
}
