import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';

type QrMode = 'text' | 'wifi' | 'vcard';

export default function QrTool() {
  const [mode, setMode] = useState<QrMode>('text');
  const [text, setText] = useState('https://tuananhms.github.io/miniWebUtiliies/');
  const [ssid, setSsid] = useState('MyWiFi');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiEnc, setWifiEnc] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [vName, setVName] = useState('Alex Nguyen');
  const [vPhone, setVPhone] = useState('+84 900 000 000');
  const [vEmail, setVEmail] = useState('hello@example.com');
  const [fg, setFg] = useState('#0f172a');
  const [bg, setBg] = useState('#ffffff');
  const [ec, setEc] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [svgStr, setSvgStr] = useState('');
  const [pngUrl, setPngUrl] = useState('');

  const payload = useMemo(() => {
    if (mode === 'wifi') return `WIFI:T:${wifiEnc};S:${ssid};P:${wifiPass};;`;
    if (mode === 'vcard') return `BEGIN:VCARD\nVERSION:3.0\nFN:${vName}\nTEL:${vPhone}\nEMAIL:${vEmail}\nEND:VCARD`;
    return text || ' ';
  }, [mode, text, ssid, wifiPass, wifiEnc, vName, vPhone, vEmail]);

  useEffect(() => {
    let alive = true;
    const opts = { errorCorrectionLevel: ec, margin: 2, width: 320, color: { dark: fg, light: bg } };
    void QRCode.toString(payload, { ...opts, type: 'svg' }).then((s) => { if (alive) setSvgStr(s); }).catch(() => {});
    void QRCode.toDataURL(payload, opts).then((u) => { if (alive) setPngUrl(u); }).catch(() => {});
    return () => { alive = false; };
  }, [payload, fg, bg, ec]);

  const downloadSvg = () => {
    const blob = new Blob([svgStr], { type: 'image/svg+xml' });
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = 'qrcode.svg';
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  return (
    <>
      <div className="toolbar">
        <button type="button" className={`btn ${mode === 'text' ? 'active' : ''}`} onClick={() => setMode('text')}>URL / Text</button>
        <button type="button" className={`btn ${mode === 'wifi' ? 'active' : ''}`} onClick={() => setMode('wifi')}>Wi-Fi Login</button>
        <button type="button" className={`btn ${mode === 'vcard' ? 'active' : ''}`} onClick={() => setMode('vcard')}>vCard Contact</button>
      </div>

      <div className="split-2">
        <div>
          {mode === 'text' && (
            <div className="field" style={{ marginBottom: 14 }}>
              <label htmlFor="qr-text">URL or Text</label>
              <textarea id="qr-text" className="code-area" style={{ minHeight: 120 }} value={text} onChange={(e) => setText(e.target.value)} />
            </div>
          )}
          {mode === 'wifi' && (
            <div className="field-grid">
              <div className="field"><label>Wi-Fi Name (SSID)</label><input value={ssid} onChange={(e) => setSsid(e.target.value)} /></div>
              <div className="field"><label>Password</label><input value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} /></div>
              <div className="field">
                <label>Security</label>
                <select value={wifiEnc} onChange={(e) => setWifiEnc(e.target.value as typeof wifiEnc)}>
                  <option value="WPA">WPA / WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Open (None)</option>
                </select>
              </div>
            </div>
          )}
          {mode === 'vcard' && (
            <div className="field-grid">
              <div className="field"><label>Full Name</label><input value={vName} onChange={(e) => setVName(e.target.value)} /></div>
              <div className="field"><label>Phone</label><input value={vPhone} onChange={(e) => setVPhone(e.target.value)} /></div>
              <div className="field"><label>Email</label><input value={vEmail} onChange={(e) => setVEmail(e.target.value)} /></div>
            </div>
          )}
          <div className="field-grid">
            <div className="field"><label>Foreground</label><input type="color" value={fg} onChange={(e) => setFg(e.target.value)} style={{ height: 42, padding: 4 }} /></div>
            <div className="field"><label>Background</label><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} style={{ height: 42, padding: 4 }} /></div>
            <div className="field">
              <label>Error Correction</label>
              <select value={ec} onChange={(e) => setEc(e.target.value as typeof ec)}>
                <option value="L">L (7%)</option>
                <option value="M">M (15%)</option>
                <option value="Q">Q (25%)</option>
                <option value="H">H (30%)</option>
              </select>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div style={{ padding: 16, background: bg, border: '1px solid var(--line)', borderRadius: 14 }}>
            {pngUrl && <img src={pngUrl} alt="Generated QR code" width={240} height={240} style={{ display: 'block' }} />}
          </div>
          <div className="toolbar" style={{ marginBottom: 0 }}>
            <a className="btn btn-primary" href={pngUrl} download="qrcode.png">Download PNG</a>
            <button type="button" className="btn" onClick={downloadSvg}>Download SVG</button>
          </div>
        </div>
      </div>
    </>
  );
}
