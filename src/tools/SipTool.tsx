import { useMemo, useState } from 'react';

const SAMPLE_SDP = `v=0
o=- 4611731400430051336 2 IN IP4 127.0.0.1
s=-
c=IN IP4 203.0.113.42
t=0 0
m=audio 49170 RTP/SAVPF 111 0 8
a=rtpmap:111 opus/48000/2
a=fmtp:111 minptime=10;useinbandfec=1
a=rtpmap:0 PCMU/8000
a=rtpmap:8 PCMA/8000
a=sendrecv
m=video 51372 RTP/SAVPF 96 98
a=rtpmap:96 VP8/90000
a=rtpmap:98 H264/90000
a=fmtp:98 profile-level-id=42e01f;packetization-mode=1
a=candidate:1 1 UDP 2122252543 192.168.1.251 51372 typ host`;

interface MediaSection {
  kind: string;
  port: string;
  proto: string;
  direction: string;
  codecs: { pt: string; name: string; fmtp?: string }[];
  candidates: string[];
}

export default function SipTool() {
  const [raw, setRaw] = useState(SAMPLE_SDP);

  const parsed = useMemo(() => {
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let connection = '—';
    const media: MediaSection[] = [];
    let cur: MediaSection | null = null;

    for (const line of lines) {
      if (line.startsWith('c=')) connection = line.slice(2);
      else if (line.startsWith('m=')) {
        const [kind, port, proto] = line.slice(2).split(' ');
        cur = { kind, port, proto, direction: 'sendrecv', codecs: [], candidates: [] };
        media.push(cur);
      } else if (cur && line.startsWith('a=rtpmap:')) {
        const m = line.slice(9).match(/^(\d+)\s+(.+)$/);
        if (m) cur.codecs.push({ pt: m[1], name: m[2] });
      } else if (cur && line.startsWith('a=fmtp:')) {
        const m = line.slice(7).match(/^(\d+)\s+(.+)$/);
        if (m) {
          const c = cur.codecs.find((x) => x.pt === m[1]);
          if (c) c.fmtp = m[2];
        }
      } else if (cur && /^a=(sendrecv|sendonly|recvonly|inactive)$/.test(line)) {
        cur.direction = line.slice(2);
      } else if (cur && line.startsWith('a=candidate:')) {
        cur.candidates.push(line.slice(12));
      }
    }
    return { connection, media };
  }, [raw]);

  return (
    <>
      <div className="field" style={{ marginBottom: 16 }}>
        <label htmlFor="sdp-in">Paste SDP / SIP Body</label>
        <textarea id="sdp-in" className="code-area" style={{ minHeight: 190 }} spellCheck={false} value={raw} onChange={(e) => setRaw(e.target.value)} />
      </div>

      <div className="stat-row">
        <div className="stat-card"><div className="stat-label">Connection (c=)</div><div className="stat-val" style={{ fontSize: 16 }}>{parsed.connection}</div></div>
        <div className="stat-card"><div className="stat-label">Media Tracks</div><div className="stat-val">{parsed.media.length}</div></div>
      </div>

      {parsed.media.map((m, i) => (
        <div key={i} className="prose-card" style={{ marginBottom: 14 }}>
          <h2 style={{ marginBottom: 8, textTransform: 'uppercase' }}>
            {m.kind} · Port {m.port} · {m.proto} ({m.direction})
          </h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>PT</th><th>Codec</th><th>Format Params (fmtp)</th></tr></thead>
              <tbody>
                {m.codecs.map((c) => (
                  <tr key={c.pt}><td><code>{c.pt}</code></td><td><strong>{c.name}</strong></td><td><code>{c.fmtp ?? '—'}</code></td></tr>
                ))}
              </tbody>
            </table>
          </div>
          {m.candidates.length > 0 && (
            <p className="status-msg status-ok">ICE Candidates ({m.candidates.length}): {m.candidates[0]}</p>
          )}
        </div>
      ))}
    </>
  );
}
