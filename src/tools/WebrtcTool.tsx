import { useEffect, useRef, useState } from 'react';

interface CandidateInfo {
  type: string;
  protocol: string;
  address: string;
  port: string;
  raw: string;
}

export default function WebrtcTool() {
  const [stun, setStun] = useState('stun:stun.l.google.com:19302');
  const [cands, setCands] = useState<CandidateInfo[]>([]);
  const [iceStatus, setIceStatus] = useState('');
  const [camInfo, setCamInfo] = useState('');
  const [camOn, setCamOn] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCam = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCamOn(false);
  };

  useEffect(() => () => stopCam(), []);

  const gatherIce = async () => {
    setCands([]);
    setIceStatus('Gathering ICE candidates...');
    try {
      const pc = new RTCPeerConnection({ iceServers: [{ urls: stun }] });
      pc.createDataChannel('test');
      pc.onicecandidate = (ev) => {
        if (!ev.candidate) {
          setIceStatus('ICE gathering complete.');
          pc.close();
          return;
        }
        const raw = ev.candidate.candidate;
        const parts = raw.split(' ');
        setCands((prev) => [
          ...prev,
          {
            protocol: parts[2] ?? 'udp',
            address: parts[4] ?? '',
            port: parts[5] ?? '',
            type: parts[7] ?? 'unknown',
            raw,
          },
        ]);
      };
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
    } catch (e) {
      setIceStatus(`ICE error: ${(e as Error).message}`);
    }
  };

  const toggleCam = async () => {
    if (camOn) {
      stopCam();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      const track = stream.getVideoTracks()[0];
      const s = track.getSettings();
      setCamInfo(`${track.label} · ${s.width ?? '?'}×${s.height ?? '?'} @ ${s.frameRate ? Math.round(s.frameRate) : '?'} fps`);
      setCamOn(true);
    } catch (e) {
      setCamInfo(`Camera error: ${(e as Error).message}`);
    }
  };

  return (
    <>
      <div className="toolbar">
        <input className="lang-select" style={{ flex: 1, minWidth: 240 }} value={stun} onChange={(e) => setStun(e.target.value)} aria-label="STUN URL" />
        <button type="button" className="btn btn-primary" onClick={() => void gatherIce()}>Test ICE / STUN</button>
        <button type="button" className={`btn ${camOn ? 'btn-danger' : 'btn-primary'}`} onClick={() => void toggleCam()}>
          {camOn ? 'Stop Camera' : 'Test Webcam'}
        </button>
      </div>

      {camOn && (
        <div style={{ marginBottom: 16 }}>
          <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', maxHeight: 320, borderRadius: 12, background: '#0f172a' }} />
          <p className="status-msg status-ok">{camInfo}</p>
        </div>
      )}

      <p className="status-msg status-ok">{iceStatus}</p>
      {cands.length > 0 && (
        <div className="table-wrap" style={{ marginTop: 10 }}>
          <table className="data-table">
            <thead><tr><th>Type</th><th>Protocol</th><th>Address</th><th>Port</th></tr></thead>
            <tbody>
              {cands.map((c, i) => (
                <tr key={i}>
                  <td><strong>{c.type}</strong></td>
                  <td>{c.protocol}</td>
                  <td><code>{c.address}</code></td>
                  <td>{c.port}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
