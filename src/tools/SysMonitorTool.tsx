import { useEffect, useRef, useState } from 'react';

interface ProbeMetric {
  id: string;
  device_id?: string;
  name?: string;
  unit?: string;
  status?: string;
  value?: number | null;
}

interface ProbeDevice {
  id: string;
  name: string;
  category?: string;
  attrs?: Record<string, string>;
}

interface ParsedSnapshot {
  source: string;
  kernel: string;
  os: string;
  cpuModel: string;
  fans: { label: string; rpm: number | null; pwm: number | null }[];
  temps: { label: string; celsius: number }[];
  metrics: { label: string; value: string }[];
}

const OS_COMMANDS: Record<string, { title: string; cmd: string; note: string }> = {
  linux: {
    title: 'Linux',
    cmd: 'tadashboard-probe --json --samples 2  # or: uname -a && lscpu | head -n 15 && sensors && nvidia-smi --query-gpu=name,temperature.gpu,fan.speed,utilization.gpu --format=csv',
    note: 'Reads kernel, CPU, hwmon fans/temps, and NVIDIA GPU (100% read-only, no root).',
  },
  windows: {
    title: 'Windows (PowerShell)',
    cmd: 'Get-CimInstance Win32_OperatingSystem | Select Caption,Version,BuildNumber; Get-CimInstance Win32_Processor | Select Name,NumberOfCores,NumberOfLogicalProcessors; Get-CimInstance Win32_VideoController | Select Name',
    note: 'Run in PowerShell and paste output below to inspect OS build, CPU, and GPU.',
  },
  macos: {
    title: 'macOS (Terminal)',
    cmd: 'uname -a && sw_vers && sysctl -n machdep.cpu.brand_string hw.ncpu hw.memsize',
    note: 'Reads Darwin kernel, macOS version, Apple Silicon/Intel CPU, and RAM.',
  },
  android: {
    title: 'Android (Termux / ADB)',
    cmd: 'uname -a && getprop ro.product.model && getprop ro.build.version.release && cat /sys/class/thermal/thermal_zone*/temp 2>/dev/null | head -n 6',
    note: 'Reads Android kernel, device model, OS version, and readable thermal zones.',
  },
};

function parseSnapshotText(raw: string): ParsedSnapshot | null {
  const text = raw.trim();
  if (!text) return null;

  // 1. Try TADashboard tadashboard-probe --json format
  if (text.startsWith('{')) {
    try {
      const doc = JSON.parse(text) as {
        devices?: ProbeDevice[];
        samples?: { metrics?: ProbeMetric[] }[];
        metrics?: ProbeMetric[];
      };
      const devices = doc.devices ?? [];
      const lastMetrics = doc.samples?.length
        ? doc.samples[doc.samples.length - 1].metrics ?? []
        : doc.metrics ?? [];

      const fansMap = new Map<string, { label: string; rpm: number | null; pwm: number | null }>();
      const temps: { label: string; celsius: number }[] = [];
      const metrics: { label: string; value: string }[] = [];
      let cpuModel = '—';
      let kernel = '—';
      let os = '—';

      for (const d of devices) {
        if (d.category === 'cpu' && d.attrs?.model) cpuModel = d.attrs.model;
        if (d.attrs?.kernel) kernel = d.attrs.kernel;
        if (d.attrs?.os) os = d.attrs.os;
      }

      for (const m of lastMetrics) {
        if (m.value === null || m.value === undefined) continue;
        const id = m.id || '';
        const name = m.name || id;
        if (id.includes('fan') || m.unit === 'rpm' || id.includes('pwm')) {
          const base = id.replace(/:(rpm|pwm|duty|speed).*$/, '').replace(/_(rpm|pwm|duty)$/, '');
          const cur = fansMap.get(base) ?? { label: name, rpm: null, pwm: null };
          if (m.unit === 'rpm' || id.includes('rpm')) cur.rpm = m.value;
          else if (m.unit === '%' || id.includes('pwm') || id.includes('fan')) cur.pwm = m.value;
          fansMap.set(base, cur);
        } else if (m.unit === '°C' || m.unit === 'C' || id.includes('temp')) {
          temps.push({ label: name, celsius: m.value });
        } else if (metrics.length < 24) {
          metrics.push({ label: name, value: `${m.value.toFixed(1)} ${m.unit ?? ''}`.trim() });
        }
      }

      return {
        source: 'tadashboard-probe JSON (Read-Only)',
        kernel,
        os,
        cpuModel,
        fans: Array.from(fansMap.values()),
        temps: temps.slice(0, 16),
        metrics,
      };
    } catch {
      // Fall through to text parser
    }
  }

  // 2. Parse raw text output from uname / sensors / nvidia-smi / sysctl / PowerShell
  const lines = text.split(/\r?\n/);
  let kernel = '—';
  let os = '—';
  let cpuModel = '—';
  const fans: { label: string; rpm: number | null; pwm: number | null }[] = [];
  const temps: { label: string; celsius: number }[] = [];
  const metrics: { label: string; value: string }[] = [];

  for (const l of lines) {
    const line = l.trim();
    if (!line) continue;
    if (/^(Linux|Darwin)\s+\S+\s+\S+/.test(line)) {
      kernel = line.split(/\s+/).slice(0, 3).join(' ');
      os = line.startsWith('Darwin') ? 'macOS' : 'Linux';
    }
    const modelM = line.match(/(?:Model name|machdep\.cpu\.brand_string|Name)\s*[:=]\s*(.+)/i);
    if (modelM && cpuModel === '—') cpuModel = modelM[1].trim();

    const rpmM = line.match(/^([^:]+):\s*(\d+)\s*RPM/i);
    if (rpmM) fans.push({ label: rpmM[1].trim(), rpm: Number(rpmM[2]), pwm: null });

    const tempM = line.match(/^([^:]+):\s*\+?(-?\d+(?:\.\d+)?)\s*°?C/i);
    if (tempM) temps.push({ label: tempM[1].trim(), celsius: Number(tempM[2]) });

    // nvidia-smi csv: Name, temp, fan %, util %
    const nvM = line.match(/^([^,]+),\s*(\d+),\s*(\d+)\s*%,\s*(\d+)\s*%/);
    if (nvM) {
      temps.push({ label: `${nvM[1].trim()} GPU`, celsius: Number(nvM[2]) });
      fans.push({ label: `${nvM[1].trim()} Fan`, rpm: null, pwm: Number(nvM[3]) });
      metrics.push({ label: `${nvM[1].trim()} Utilization`, value: `${nvM[4]} %` });
    }
  }

  return { source: 'Imported System Output (Read-Only)', kernel, os, cpuModel, fans, temps, metrics };
}

export default function SysMonitorTool() {
  const [platform, setPlatform] = useState('Detecting...');
  const [arch, setArch] = useState('—');
  const [cores] = useState(() => navigator.hardwareConcurrency || 0);
  const [deviceMem] = useState(() => (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? null);
  const [gpuInfo, setGpuInfo] = useState({ vendor: 'Detecting...', renderer: '—', webgpu: 'Checking...' });
  const [storage, setStorage] = useState('—');
  const [battery, setBattery] = useState('Not exposed by browser');
  const [netInfo, setNetInfo] = useState('—');
  const [fps, setFps] = useState(0);
  const [lagMs, setLagMs] = useState(0);
  const [heapText, setHeapText] = useState('—');
  const [osTab, setOsTab] = useState<keyof typeof OS_COMMANDS>('linux');
  const [snapInput, setSnapInput] = useState('');
  const [snapshot, setSnapshot] = useState<ParsedSnapshot | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Detect browser-exposed hardware & platform facts across Linux, Windows, macOS, Android
  useEffect(() => {
    const nav = navigator as Navigator & {
      userAgentData?: {
        platform?: string;
        mobile?: boolean;
        getHighEntropyValues?: (h: string[]) => Promise<Record<string, string>>;
      };
      getBattery?: () => Promise<{ level: number; charging: boolean }>;
      connection?: { effectiveType?: string; downlink?: number; rtt?: number };
      gpu?: { requestAdapter?: () => Promise<{ info?: { vendor?: string; architecture?: string; description?: string } } | null> };
    };

    const ua = navigator.userAgent;
    const fallbackOs = /Android/i.test(ua)
      ? 'Android'
      : /iPhone|iPad/i.test(ua)
      ? 'iOS'
      : /Windows/i.test(ua)
      ? 'Windows'
      : /Mac OS X/i.test(ua)
      ? 'macOS'
      : /Linux/i.test(ua)
      ? 'Linux'
      : navigator.platform || 'Unknown';
    setPlatform(fallbackOs);

    if (/Windows/i.test(fallbackOs)) setOsTab('windows');
    else if (/macOS/i.test(fallbackOs)) setOsTab('macos');
    else if (/Android/i.test(fallbackOs)) setOsTab('android');

    if (nav.userAgentData?.getHighEntropyValues) {
      nav.userAgentData
        .getHighEntropyValues(['architecture', 'bitness', 'platform', 'platformVersion', 'model'])
        .then((v) => {
          const p = [v.platform || fallbackOs, v.platformVersion].filter(Boolean).join(' ');
          setPlatform(p);
          setArch([v.architecture, v.bitness ? `${v.bitness}-bit` : '', v.model].filter(Boolean).join(' · ') || '—');
        })
        .catch(() => {});
    }

    // WebGL GPU detection
    try {
      const c = document.createElement('canvas');
      const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
      if (gl) {
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        const vendor = dbg ? String(gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL)) : String(gl.getParameter(gl.VENDOR));
        const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
        setGpuInfo((prev) => ({ ...prev, vendor, renderer }));
      }
    } catch {}

    // WebGPU adapter info
    if (nav.gpu?.requestAdapter) {
      nav.gpu
        .requestAdapter()
        .then((ad) => {
          if (!ad) {
            setGpuInfo((prev) => ({ ...prev, webgpu: 'No WebGPU adapter' }));
            return;
          }
          const i = ad.info;
          const desc = [i?.vendor, i?.architecture, i?.description].filter(Boolean).join(' · ') || 'WebGPU Ready';
          setGpuInfo((prev) => ({ ...prev, webgpu: desc }));
        })
        .catch(() => setGpuInfo((prev) => ({ ...prev, webgpu: 'Unavailable' })));
    } else {
      setGpuInfo((prev) => ({ ...prev, webgpu: 'Not supported in this browser' }));
    }

    // Storage estimate
    if (navigator.storage?.estimate) {
      navigator.storage
        .estimate()
        .then((e) => {
          const usedMB = ((e.usage ?? 0) / 1048576).toFixed(1);
          const quotaGB = ((e.quota ?? 0) / 1073741824).toFixed(1);
          setStorage(`${usedMB} MB used / ${quotaGB} GB quota`);
        })
        .catch(() => {});
    }

    // Battery
    if (nav.getBattery) {
      nav
        .getBattery()
        .then((b) => setBattery(`${Math.round(b.level * 100)}% (${b.charging ? 'Charging' : 'On Battery'})`))
        .catch(() => {});
    }

    // Network
    if (nav.connection) {
      const c = nav.connection;
      setNetInfo(`${(c.effectiveType ?? 'unknown').toUpperCase()} · ${c.downlink ?? '?'} Mbps · RTT ${c.rtt ?? '?'} ms`);
    } else {
      setNetInfo(navigator.onLine ? 'Online' : 'Offline');
    }
  }, []);

  // Live FPS, Event-Loop Lag, and JS Heap chart
  useEffect(() => {
    let rafId = 0;
    let frames = 0;
    let lastSec = performance.now();
    let lastTick = performance.now();
    const lagHist: number[] = new Array(60).fill(0);
    const fpsHist: number[] = new Array(60).fill(60);

    const drawChart = () => {
      const c = canvasRef.current;
      if (!c) return;
      const ctx = c.getContext('2d')!;
      const w = c.width;
      const h = c.height;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#1e293b';
      for (let g = 1; g < 4; g++) {
        ctx.beginPath();
        ctx.moveTo(0, (h * g) / 4);
        ctx.lineTo(w, (h * g) / 4);
        ctx.stroke();
      }

      // FPS line (cyan)
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      fpsHist.forEach((v, i) => {
        const x = (i / (fpsHist.length - 1)) * w;
        const y = h - Math.min(1, v / 144) * (h - 20) - 10;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Event loop lag line (amber)
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      lagHist.forEach((v, i) => {
        const x = (i / (lagHist.length - 1)) * w;
        const y = h - Math.min(1, v / 50) * (h - 20) - 10;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };

    const loop = (now: number) => {
      frames++;
      const dt = now - lastTick;
      lastTick = now;
      if (now - lastSec >= 500) {
        const curFps = Math.round((frames * 1000) / (now - lastSec));
        const curLag = Math.max(0, Math.round(dt - 16.6));
        setFps(curFps);
        setLagMs(curLag);
        fpsHist.push(curFps);
        fpsHist.shift();
        lagHist.push(curLag);
        lagHist.shift();
        frames = 0;
        lastSec = now;

        const perfMem = (performance as Performance & { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
        if (perfMem) {
          setHeapText(`${(perfMem.usedJSHeapSize / 1048576).toFixed(1)} / ${(perfMem.jsHeapSizeLimit / 1048576).toFixed(0)} MB`);
        }
        drawChart();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const exportJson = () => {
    const report = {
      capturedAt: new Date().toISOString(),
      platform,
      arch,
      logicalCores: cores,
      deviceMemoryGB: deviceMem,
      gpu: gpuInfo,
      screen: `${window.screen.width}x${window.screen.height} @${window.devicePixelRatio}x`,
      storage,
      battery,
      network: netInfo,
      importedSnapshot: snapshot,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = 'system-hardware-report.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  return (
    <>
      <div className="toolbar">
        <span className="badge badge-live">Read-Only Monitor · Fan Control Disabled</span>
        <button type="button" className="btn btn-primary" onClick={exportJson}>Export Hardware JSON</button>
      </div>

      {/* Top TADashboard-style hardware tiles */}
      <div className="stat-row">
        <div className="stat-card">
          <div className="stat-label">Platform &amp; OS</div>
          <div className="stat-val" style={{ fontSize: 16 }}>{snapshot?.os && snapshot.os !== '—' ? snapshot.os : platform}</div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Arch: {arch}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">CPU Threads</div>
          <div className="stat-val">{cores || '—'}</div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{snapshot?.cpuModel && snapshot.cpuModel !== '—' ? snapshot.cpuModel : 'Logical cores (browser)'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">RAM / JS Heap</div>
          <div className="stat-val" style={{ fontSize: 17 }}>{deviceMem ? `≥ ${deviceMem} GB` : '—'}</div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Heap: {heapText}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Display &amp; Live FPS</div>
          <div className="stat-val" style={{ fontSize: 17 }}>{fps} FPS</div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{window.screen.width}×{window.screen.height} · {window.devicePixelRatio}x · Lag {lagMs}ms</div>
        </div>
      </div>

      {/* GPU, Kernel, Battery, Storage table */}
      <div className="table-wrap" style={{ marginBottom: 16 }}>
        <table className="data-table">
          <tbody>
            <tr><th>GPU Renderer (WebGL)</th><td><code>{gpuInfo.renderer}</code> ({gpuInfo.vendor})</td></tr>
            <tr><th>WebGPU Adapter</th><td><code>{gpuInfo.webgpu}</code></td></tr>
            <tr><th>Kernel / Build</th><td><code>{snapshot?.kernel && snapshot.kernel !== '—' ? snapshot.kernel : 'Browser sandboxed — import snapshot below to view exact kernel'}</code></td></tr>
            <tr><th>Browser Storage</th><td>{storage}</td></tr>
            <tr><th>Battery</th><td>{battery}</td></tr>
            <tr><th>Network</th><td>{netInfo}</td></tr>
          </tbody>
        </table>
      </div>

      {/* Live Frame Rate & Event-Loop Lag Graph */}
      <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 6 }}>
        Live Performance Timeline — <span style={{ color: '#0ea5e9' }}>FPS</span> &amp; <span style={{ color: '#f59e0b' }}>Event-Loop Lag (ms)</span>
      </div>
      <canvas ref={canvasRef} className="viz-canvas" width={960} height={150} style={{ height: 150, marginBottom: 18 }} />

      {/* Read-Only Fans & Thermal Section */}
      <div className="prose-card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <h2 style={{ margin: 0 }}>Fans &amp; Thermal Sensors (Read-Only)</h2>
          <span className="slug-pill">Monitoring Only · No PWM Writes</span>
        </div>

        {snapshot && (snapshot.fans.length > 0 || snapshot.temps.length > 0) ? (
          <>
            {snapshot.fans.length > 0 && (
              <div className="stat-row">
                {snapshot.fans.map((f, i) => (
                  <div key={i} className="stat-card">
                    <div className="stat-label">{f.label}</div>
                    <div className="stat-val" style={{ fontSize: 18 }}>
                      {f.rpm !== null ? `${Math.round(f.rpm)} RPM` : ''}
                      {f.rpm !== null && f.pwm !== null ? ' · ' : ''}
                      {f.pwm !== null ? `${Math.round(f.pwm)}%` : ''}
                    </div>
                    {f.pwm !== null && (
                      <div className="meter-bar" style={{ height: 8, marginTop: 8, marginBottom: 0 }}>
                        <div className="meter-fill" style={{ width: `${Math.min(100, Math.max(0, f.pwm))}%` }} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            {snapshot.temps.length > 0 && (
              <div className="stat-row">
                {snapshot.temps.map((t, i) => (
                  <div key={i} className="stat-card">
                    <div className="stat-label">{t.label}</div>
                    <div className="stat-val" style={{ fontSize: 18, color: t.celsius >= 80 ? 'var(--crit)' : t.celsius >= 68 ? 'var(--warn)' : 'var(--ok)' }}>
                      {t.celsius.toFixed(1)} °C
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <p style={{ margin: '0 0 12px', color: 'var(--muted)', fontSize: 14 }}>
            Web browsers block direct access to kernel sensors and fan RPM for security on Linux, Windows, macOS, and Android.
            To view <strong>Fan RPM/PWM, Temperatures, and Kernel info (read-only)</strong> here, run the command for your OS below and paste or drop the output:
          </p>
        )}

        <div className="toolbar" style={{ marginBottom: 10 }}>
          {(Object.keys(OS_COMMANDS) as (keyof typeof OS_COMMANDS)[]).map((k) => (
            <button key={k} type="button" className={`btn ${osTab === k ? 'active' : ''}`} onClick={() => setOsTab(k)}>
              {OS_COMMANDS[k].title}
            </button>
          ))}
        </div>
        <pre className="cmd-box" style={{ marginBottom: 8, fontSize: 12 }}>{OS_COMMANDS[osTab].cmd}</pre>
        <p style={{ margin: '0 0 12px', fontSize: 12, color: 'var(--muted)' }}>{OS_COMMANDS[osTab].note}</p>

        <div className="field" style={{ marginBottom: 10 }}>
          <label htmlFor="sys-snap">Paste `tadashboard-probe --json` or Command Output</label>
          <textarea
            id="sys-snap"
            className="code-area"
            style={{ minHeight: 110 }}
            placeholder="Paste JSON from tadashboard-probe --json or output from sensors / nvidia-smi / uname -a / PowerShell..."
            value={snapInput}
            onChange={(e) => {
              setSnapInput(e.target.value);
              setSnapshot(parseSnapshotText(e.target.value));
            }}
          />
        </div>
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <label className="btn" style={{ cursor: 'pointer' }}>
            Upload JSON / TXT Snapshot
            <input
              type="file"
              accept=".json,.txt,.log"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const txt = await f.text();
                setSnapInput(txt);
                setSnapshot(parseSnapshotText(txt));
              }}
            />
          </label>
          {snapshot && <button type="button" className="btn" onClick={() => { setSnapInput(''); setSnapshot(null); }}>Clear Snapshot</button>}
        </div>
      </div>
    </>
  );
}
