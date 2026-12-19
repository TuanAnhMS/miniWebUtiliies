import { useMemo, useState } from 'react';

export default function ApiTool() {
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('https://jsonplaceholder.typicode.com/todos/1');
  const [headersRaw, setHeadersRaw] = useState('Accept: application/json');
  const [body, setBody] = useState('{\n  "title": "hello"\n}');
  const [resp, setResp] = useState('');
  const [meta, setMeta] = useState('');
  const [loading, setLoading] = useState(false);

  const parsedHeaders = useMemo(() => {
    const out: [string, string][] = [];
    for (const line of headersRaw.split(/\r?\n/)) {
      const idx = line.indexOf(':');
      if (idx > 0) out.push([line.slice(0, idx).trim(), line.slice(idx + 1).trim()]);
    }
    return out;
  }, [headersRaw]);

  const curlCmd = useMemo(() => {
    const parts = [`curl -X ${method}`, `'${url}'`];
    for (const [k, v] of parsedHeaders) parts.push(`-H '${k}: ${v}'`);
    if (method !== 'GET' && method !== 'HEAD' && body.trim()) {
      parts.push(`-d '${body.replace(/'/g, "'\\''")}'`);
    }
    return parts.join(' \\\n  ');
  }, [method, url, parsedHeaders, body]);

  const send = async () => {
    setLoading(true);
    setMeta('Sending...');
    const t0 = performance.now();
    try {
      const init: RequestInit = {
        method,
        headers: Object.fromEntries(parsedHeaders),
      };
      if (method !== 'GET' && method !== 'HEAD' && body.trim()) init.body = body;
      const r = await fetch(url, init);
      const text = await r.text();
      const dt = Math.round(performance.now() - t0);
      setMeta(`HTTP ${r.status} ${r.statusText} · ${dt} ms · ${text.length} bytes`);
      try {
        setResp(JSON.stringify(JSON.parse(text), null, 2));
      } catch {
        setResp(text);
      }
    } catch (e) {
      setMeta(`Request failed (often CORS on remote servers): ${(e as Error).message}`);
      setResp('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="toolbar">
        <select className="lang-select" value={method} onChange={(e) => setMethod(e.target.value)}>
          {['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD'].map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <input className="lang-select" style={{ flex: 1, minWidth: 240 }} value={url} onChange={(e) => setUrl(e.target.value)} />
        <button type="button" className="btn btn-primary" disabled={loading} onClick={() => void send()}>
          {loading ? 'Sending...' : 'Send Request'}
        </button>
        <button type="button" className="btn" onClick={() => void navigator.clipboard.writeText(curlCmd)}>Copy cURL</button>
      </div>

      <div className="split-2" style={{ marginBottom: 14 }}>
        <div className="field"><label>Headers (Key: Value per line)</label><textarea className="code-area" style={{ minHeight: 120 }} value={headersRaw} onChange={(e) => setHeadersRaw(e.target.value)} /></div>
        <div className="field"><label>Request Body (POST / PUT / PATCH)</label><textarea className="code-area" style={{ minHeight: 120 }} value={body} onChange={(e) => setBody(e.target.value)} /></div>
      </div>

      <div className="field" style={{ marginBottom: 14 }}>
        <label>Generated cURL Command</label>
        <pre className="cmd-box">{curlCmd}</pre>
      </div>

      {meta && <p className="status-msg status-ok">{meta}</p>}
      {resp && (
        <div className="field" style={{ marginTop: 10 }}>
          <label>Response</label>
          <textarea className="code-area" style={{ minHeight: 200 }} readOnly value={resp} />
        </div>
      )}
    </>
  );
}
