import { useEffect, useMemo, useRef, useState } from 'react';

type PlatformId = 'linux' | 'windows' | 'macos' | 'android';

interface ProbeMetric {
  id: string;
  name?: string;
  unit?: string;
  value?: number | null;
}

interface ProbeDevice {
  id: string;
  name: string;
  category?: string;
  attrs?: Record<string, string>;
}

interface Snapshot {
  kernel: string;
  os: string;
  cpuModel: string;
  cpuUtil: number | null;
  cpuTemp: number | null;
  gpuUtil: number | null;
  gpuTemp: number | null;
  memPct: number | null;
  coreUtils: number[];
  fans: { label: string; rpm: number | null; pwm: number | null }[];
  temps: { label: string; celsius: number }[];
}

interface PlatformProfile {
  id: PlatformId;
  name: string;
  panelTitle: string;
  fanSource: string;
  probeCmd: string;
  probeHint: string;
}

const PROFILES: Record<PlatformId, PlatformProfile> = {
  linux: {
    id: 'linux',
    name: 'Linux',
    panelTitle: 'Linux Hardware & Kernel Monitor',
    fanSource: 'hwmon · NVML (Read-Only)',
    probeCmd: 'tadashboard-probe --json --samples 2  # or: uname -r && sensors && nvidia-smi --query-gpu=name,temperature.gpu,fan.speed,utilization.gpu --format=csv',
    probeHint: 'Paste output from tadashboard-probe --json, sensors, or nvidia-smi to populate live Linux kernel, per-core CPU, temperatures, and read-only Fan RPM/PWM.',
  },
  windows: {
    id: 'windows',
    name: 'Windows',
    panelTitle: 'Windows Task & Hardware Monitor',
    fanSource: 'WMI · NVML (Read-Only)',
    probeCmd: 'Get-CimInstance Win32_OperatingSystem | Select Caption,Version; Get-CimInstance Win32_Processor | Select Name,LoadPercentage; nvidia-smi --query-gpu=name,temperature.gpu,fan.speed,utilization.gpu --format=csv',
    probeHint: 'Run in PowerShell and paste the output to view Windows build, CPU model, GPU temperature, and read-only Fan speed.',
  },
  macos: {
    id: 'macos',
    name: 'macOS',
    panelTitle: 'macOS Activity & Hardware Monitor',
    fanSource: 'SMC · IOKit (Read-Only)',
    probeCmd: 'uname -sr && sw_vers && sysctl -n machdep.cpu.brand_string hw.ncpu hw.memsize',
    probeHint: 'Run in Terminal and paste output to view Darwin kernel, macOS version, Apple Silicon/Intel CPU, and memory.',
  },
  android: {
    id: 'android',
    name: 'Android',
    panelTitle: 'Android Device & Thermal Monitor',
    fanSource: 'Thermal Zones (Read-Only)',
    probeCmd: 'uname -r && getprop ro.product.model && getprop ro.build.version.release && cat /sys/class/thermal/thermal_zone*/temp 2>/dev/null | head -n 6',
    probeHint: 'Run in Termux or ADB and paste output to inspect Android kernel, model, and thermal zones.',
  },
};

function detectPlatform(): PlatformId {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return 'android';
  if (/Windows/i.test(ua)) return 'windows';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'macos';
  return 'linux';
}

function heatColor(pct: number): string {
  if (pct >= 85) return '#ef4444';
  if (pct >= 65) return '#f59e0b';
  if (pct >= 35) return '#0ea5e9';
  return '#10b981';
}

function Gauge({ value, tone }: { value: number | null; tone: 'cpu' | 'gpu' | 'mem' | 'ok' }) {
  const r = 34;
  const circ = 2 * Math.PI * r;
  const arc = circ * 0.75; // 270° instrument arc like TADashboard
  const pct = value === null ? 0 : Math.max(0, Math.min(100, value));
  const filled = (pct / 100) * arc;
  return (
    <svg className="tad-gauge" viewBox="0 0 86 86" aria-hidden="true">
      <circle
        cx="43"
        cy="43"
        r={r}
        className="tad-gauge-track"
        strokeDasharray={`${arc} ${circ}`}
        transform="rotate(135 43 43)"
      />
      <circle
        cx="43"
        cy="43"
        r={r}
        className={`tad-gauge-fill tad-tone-${tone}`}
        strokeDasharray={`${filled} ${circ}`}
        transform="rotate(135 43 43)"
      />
    </svg>
  );
}

function FanRotor({ rpm, pwm }: { rpm: number | null; pwm: number | null }) {
  const speed = pwm !== null ? pwm : rpm !== null ? Math.min(100, rpm / 25) : 0;
  const spinSec = speed > 5 ? Math.max(0.35, 3.2 - (speed / 100) * 2.7) : 0;
  return (
    <svg
      className={`tad-rotor ${spinSec === 0 ? 'idle' : ''}`}
      style={{ '--spin': `${spinSec}s` } as React.CSSProperties}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
      <path d="M12 10C12 6 15 3 18 5c2 1.3.5 4.8-3.8 5.8" />
      <path d="M14 12c4 0 7 3 5 6-1.3 2-4.8.5-5.8-3.8" />
      <path d="M12 14c0 4-3 7-6 5-2-1.3-.5-4.8 3.8-5.8" />
      <path d="M10 12c-4 0-7-3-5-6 1.3-2 4.8-.5 5.8 3.8" />
    </svg>
  );
}

function parseSnapshot(raw: string): Snapshot | null {
  const text = raw.trim();
  if (!text) return null;

  if (text.startsWith('{')) {
    try {
      const doc = JSON.parse(text) as {
        devices?: ProbeDevice[];
        samples?: { metrics?: ProbeMetric[] }[];
        metrics?: ProbeMetric[];
      };
      const devices = doc.devices ?? [];
      const ms = doc.samples?.length ? doc.samples[doc.samples.length - 1].metrics ?? [] : doc.metrics ?? [];
      let kernel = '—', os = '—', cpuModel = '—';
      let cpuUtil: number | null = null, cpuTemp: number | null = null;
      let gpuUtil: number | null = null, gpuTemp: number | null = null, memPct: number | null = null;
      const coreUtils: number[] = [];
      const fansMap = new Map<string, { label: string; rpm: number | null; pwm: number | null }>();
      const temps: { label: string; celsius: number }[] = [];

      for (const d of devices) {
        if (d.category === 'cpu' && d.attrs?.model) cpuModel = d.attrs.model;
        if (d.attrs?.kernel) kernel = d.attrs.kernel;
        if (d.attrs?.os) os = d.attrs.os;
      }
      for (const m of ms) {
        if (m.value === null || m.value === undefined) continue;
        const id = m.id || '';
        const name = m.name || id;
        if (/:cpu\d+:util$/.test(id)) coreUtils.push(m.value);
        else if (id.endsWith(':util') && id.includes(':cpu:')) cpuUtil = m.value;
        else if (id.endsWith(':util') && id.includes(':gpu:')) gpuUtil = m.value;
        else if (id.includes(':memory:') && (id.endsWith(':used_pct') || id.endsWith(':percent'))) memPct = m.value;
        else if (id.includes('fan') || m.unit === 'rpm' || id.includes('pwm')) {
          const base = id.replace(/:(rpm|pwm|duty|speed).*$/, '').replace(/_(rpm|pwm|duty)$/, '');
          const cur = fansMap.get(base) ?? { label: name, rpm: null, pwm: null };
          if (m.unit === 'rpm' || id.includes('rpm')) cur.rpm = m.value;
          else if (m.unit === '%' || id.includes('pwm') || id.includes('fan')) cur.pwm = m.value;
          fansMap.set(base, cur);
        } else if (m.unit === '°C' || m.unit === 'C' || id.includes('temp')) {
          temps.push({ label: name, celsius: m.value });
          if (id.includes('gpu') && gpuTemp === null) gpuTemp = m.value;
          if ((id.includes('cpu') || id.includes('tctl') || id.includes('coretemp')) && cpuTemp === null) cpuTemp = m.value;
        }
      }
      return { kernel, os, cpuModel, cpuUtil, cpuTemp, gpuUtil, gpuTemp, memPct, coreUtils, fans: Array.from(fansMap.values()), temps: temps.slice(0, 14) };
    } catch {}
  }

  // Raw CLI output parser (uname, sensors, nvidia-smi, PowerShell, sysctl)
  let kernel = '—', os = '—', cpuModel = '—';
  let cpuUtil: number | null = null, cpuTemp: number | null = null;
  let gpuUtil: number | null = null, gpuTemp: number | null = null;
  const fans: { label: string; rpm: number | null; pwm: number | null }[] = [];
  const temps: { label: string; celsius: number }[] = [];

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (/^(Linux|Darwin)\s+\S+/.test(line)) kernel = line.split(/\s+/).slice(0, 3).join(' ');
    else if (/^\d+\.\d+\.\d+-\S+/.test(line) && kernel === '—') kernel = line;
    const mod = line.match(/(?:Model name|Name)\s*[:=]\s*(.+)/i);
    if (mod && cpuModel === '—') cpuModel = mod[1].trim();
    const rpmM = line.match(/^([^:]+):\s*(\d+)\s*RPM/i);
    if (rpmM) fans.push({ label: rpmM[1].trim(), rpm: Number(rpmM[2]), pwm: null });
    const tempM = line.match(/^([^:]+):\s*\+?(-?\d+(?:\.\d+)?)\s*°?C/i);
    if (tempM) {
      const c = Number(tempM[2]);
      temps.push({ label: tempM[1].trim(), celsius: c });
      if (/tctl|package|cpu/i.test(tempM[1]) && cpuTemp === null) cpuTemp = c;
    }
    const nvM = line.match(/^([^,]+),\s*(\d+),\s*(\d+)\s*%,\s*(\d+)\s*%/);
    if (nvM) {
      gpuTemp = Number(nvM[2]);
      gpuUtil = Number(nvM[4]);
      temps.push({ label: `${nvM[1].trim()} GPU`, celsius: gpuTemp });
      fans.push({ label: `${nvM[1].trim()} Fan`, rpm: null, pwm: Number(nvM[3]) });
    }
  }
  return { kernel, os, cpuModel, cpuUtil, cpuTemp, gpuUtil, gpuTemp, memPct: null, coreUtils: [], fans, temps };
}

export default function SysMonitorTool() {
  const osId = useMemo(() => detectPlatform(), []);
  const profile = PROFILES[osId];

  const [osVer, setOsVer] = useState(profile.name);
  const [arch, setArch] = useState('—');
  const [cores] = useState(() => navigator.hardwareConcurrency || 4);
  const [deviceMem] = useState(() => (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? null);
  const [gpu, setGpu] = useState({ vendor: '—', renderer: 'Detecting...', webgpu: '—' });
  const [storage, setStorage] = useState({ pct: 0, text: '—' });
  const [battery, setBattery] = useState<{ pct: number | null; text: string }>({ pct: null, text: 'AC / N/A' });
  const [netText, setNetText] = useState('Online');
  const [fps, setFps] = useState(60);
  const [lagMs, setLagMs] = useState(0);
  const [heap, setHeap] = useState<{ pct: number | null; used: string; limit: string }>({ pct: null, used: '—', limit: '—' });
  const [snapInput, setSnapInput] = useState('');
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const nav = navigator as Navigator & {
      userAgentData?: { getHighEntropyValues?: (h: string[]) => Promise<Record<string, string>> };
      getBattery?: () => Promise<{ level: number; charging: boolean }>;
      connection?: { effectiveType?: string; downlink?: number; rtt?: number };
      gpu?: { requestAdapter?: () => Promise<{ info?: { vendor?: string; architecture?: string } } | null> };
    };

    nav.userAgentData
      ?.getHighEntropyValues?.(['architecture', 'bitness', 'platform', 'platformVersion', 'model'])
      .then((v) => {
        setOsVer([v.platform || profile.name, v.platformVersion].filter(Boolean).join(' '));
        setArch([v.architecture, v.bitness ? `${v.bitness}-bit` : '', v.model].filter(Boolean).join(' · ') || '—');
      })
      .catch(() => {});

    try {
      const c = document.createElement('canvas');
      const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
      if (gl) {
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        const vendor = dbg ? String(gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL)) : String(gl.getParameter(gl.VENDOR));
        const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
        setGpu((p) => ({ ...p, vendor, renderer: renderer.replace(/^ANGLE \(([^,]+),\s*/, '').replace(/, OpenGL.*|\)$/, '') }));
      }
    } catch {}

    nav.gpu
      ?.requestAdapter?.()
      .then((ad) => setGpu((p) => ({ ...p, webgpu: ad ? [ad.info?.vendor, ad.info?.architecture].filter(Boolean).join(' ') || 'Ready' : 'No adapter' })))
      .catch(() => {});

    navigator.storage
      ?.estimate?.()
      .then((e) => {
        const u = e.usage ?? 0;
        const q = e.quota ?? 1;
        setStorage({ pct: Math.round((u / q) * 100), text: `${(u / 1048576).toFixed(0)} MB / ${(q / 1073741824).toFixed(0)} GB` });
      })
      .catch(() => {});

    nav.getBattery
      ?.()
      .then((b) => setBattery({ pct: Math.round(b.level * 100), text: b.charging ? 'Charging' : 'Battery' }))
      .catch(() => {});

    if (nav.connection) {
      setNetText(`${(nav.connection.effectiveType ?? '').toUpperCase()} · ${nav.connection.downlink ?? '?'} Mbps`);
    }
  }, [profile.name]);

  // Live TADashboard-style 60-second timeline
  useEffect(() => {
    let rafId = 0;
    let frames = 0;
    let lastSec = performance.now();
    let lastTick = performance.now();
    const fpsHist = new Array(60).fill(60);
    const lagHist = new Array(60).fill(0);

    const draw = () => {
      const c = canvasRef.current;
      if (!c) return;
      const g = c.getContext('2d')!;
      const w = c.width;
      const h = c.height;
      const isDark = document.documentElement.dataset.theme === 'dark';
      g.fillStyle = isDark ? '#0b1120' : '#f8fafc';
      g.fillRect(0, 0, w, h);

      g.strokeStyle = isDark ? '#1e293b' : '#e2e8f0';
      g.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        g.beginPath();
        g.moveTo(0, (h * i) / 4);
        g.lineTo(w, (h * i) / 4);
        g.stroke();
      }

      const plot = (arr: number[], maxVal: number, stroke: string, fill: string) => {
        g.beginPath();
        arr.forEach((v, i) => {
          const x = (i / (arr.length - 1)) * w;
          const y = h - Math.min(1, v / maxVal) * (h - 18) - 8;
          if (i === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        });
        g.strokeStyle = stroke;
        g.lineWidth = 2.2;
        g.stroke();
        g.lineTo(w, h);
        g.lineTo(0, h);
        g.closePath();
        g.fillStyle = fill;
        g.fill();
      };

      plot(fpsHist, 144, '#0284c7', 'rgba(2, 132, 199, 0.10)');
      plot(lagHist, 50, '#d97706', 'rgba(217, 119, 6, 0.12)');
    };

    const tick = (now: number) => {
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

        const pm = (performance as Performance & { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
        if (pm) {
          setHeap({
            pct: Math.round((pm.usedJSHeapSize / pm.jsHeapSizeLimit) * 100),
            used: `${(pm.usedJSHeapSize / 1048576).toFixed(0)} MB`,
            limit: `${(pm.jsHeapSizeLimit / 1048576).toFixed(0)} MB`,
          });
        }
        draw();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const coreCols = cores > 32 ? 16 : cores > 8 ? 8 : Math.max(2, cores);
  const cpuGaugeVal = snapshot?.cpuUtil ?? Math.min(100, lagMs * 2);
  const gpuGaugeVal = snapshot?.gpuUtil ?? Math.min(100, Math.round((fps / 120) * 100));
  const memGaugeVal = snapshot?.memPct ?? heap.pct ?? 0;
  const fourthGaugeVal = osId === 'android' ? battery.pct ?? 0 : storage.pct;

  const exportReport = () => {
    const blob = new Blob(
      [JSON.stringify({ platform: osId, os: osVer, arch, cores, deviceMem, gpu, storage, battery, netText, snapshot }, null, 2)],
      { type: 'application/json' }
    );
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = `tad-web-${osId}-report.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  return (
    <div className="tad-wrap">
      {/* TADashboard-style single-platform host header */}
      <div className="tad-bar">
        <div className="tad-host-info">
          <span className="tad-os-badge">{profile.name} Mode</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 15 }}>{profile.panelTitle}</div>
            <div className="tad-host-line">
              {snapshot?.cpuModel && snapshot.cpuModel !== '—' ? snapshot.cpuModel : `${cores} Logical CPUs (${arch})`} · {gpu.renderer} · {osVer}
              {snapshot?.kernel && snapshot.kernel !== '—' ? ` · ${snapshot.kernel}` : ''}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="tad-chip"><span className="tad-dot" /> Read-Only · No Fan Control</span>
          <button type="button" className="btn btn-primary" onClick={exportReport}>Export JSON</button>
        </div>
      </div>

      {/* 12-column TADashboard Instrument Grid */}
      <div className="tad-grid">
        {/* Tile 1: CPU */}
        <section className="tad-panel tad-s3 tad-tile">
          <div className="tad-head">
            <h3>CPU</h3>
            <span className="tad-dev">{snapshot?.cpuModel && snapshot.cpuModel !== '—' ? snapshot.cpuModel : `${cores} Threads`}</span>
          </div>
          <div>
            <div className="tad-lbl">{snapshot?.cpuUtil !== null && snapshot?.cpuUtil !== undefined ? 'Utilization' : 'Thread Lag'}</div>
            <div className="tad-big">
              {snapshot?.cpuUtil !== null && snapshot?.cpuUtil !== undefined ? snapshot.cpuUtil.toFixed(0) : lagMs}
              <small>{snapshot?.cpuUtil !== null && snapshot?.cpuUtil !== undefined ? '%' : 'ms'}</small>
            </div>
          </div>
          <Gauge value={cpuGaugeVal} tone="cpu" />
          <div className="tad-stats">
            <div className="tad-stat"><div className="tad-lbl">Threads</div><div className="v">{cores}</div></div>
            <div className="tad-stat"><div className="tad-lbl">Arch</div><div className="v">{arch.split(' · ')[0]}</div></div>
            <div className="tad-stat"><div className="tad-lbl">Temp</div><div className="v">{snapshot?.cpuTemp != null ? `${snapshot.cpuTemp.toFixed(0)}°C` : 'n/a'}</div></div>
          </div>
        </section>

        {/* Tile 2: GPU */}
        <section className="tad-panel tad-s3 tad-tile">
          <div className="tad-head">
            <h3>GPU</h3>
            <span className="tad-dev" title={gpu.renderer}>{gpu.renderer}</span>
          </div>
          <div>
            <div className="tad-lbl">{snapshot?.gpuUtil != null ? 'Utilization' : 'Render Rate'}</div>
            <div className="tad-big">
              {snapshot?.gpuUtil != null ? snapshot.gpuUtil.toFixed(0) : fps}
              <small>{snapshot?.gpuUtil != null ? '%' : 'fps'}</small>
            </div>
          </div>
          <Gauge value={gpuGaugeVal} tone="gpu" />
          <div className="tad-stats">
            <div className="tad-stat"><div className="tad-lbl">WebGPU</div><div className="v">{gpu.webgpu}</div></div>
            <div className="tad-stat"><div className="tad-lbl">Temp</div><div className="v">{snapshot?.gpuTemp != null ? `${snapshot.gpuTemp.toFixed(0)}°C` : 'n/a'}</div></div>
            <div className="tad-stat"><div className="tad-lbl">DPR</div><div className="v">{window.devicePixelRatio}×</div></div>
          </div>
        </section>

        {/* Tile 3: Memory */}
        <section className="tad-panel tad-s3 tad-tile">
          <div className="tad-head">
            <h3>Memory</h3>
            <span className="tad-dev">{deviceMem ? `≥ ${deviceMem} GiB RAM` : 'Browser Heap'}</span>
          </div>
          <div>
            <div className="tad-lbl">{snapshot?.memPct != null ? 'System RAM' : 'JS Heap'}</div>
            <div className="tad-big">
              {snapshot?.memPct != null ? snapshot.memPct.toFixed(0) : heap.pct ?? '—'}
              <small>%</small>
            </div>
          </div>
          <Gauge value={memGaugeVal} tone="mem" />
          <div className="tad-stats">
            <div className="tad-stat"><div className="tad-lbl">Used</div><div className="v">{heap.used}</div></div>
            <div className="tad-stat"><div className="tad-lbl">Limit</div><div className="v">{heap.limit}</div></div>
            <div className="tad-stat"><div className="tad-lbl">RAM</div><div className="v">{deviceMem ? `${deviceMem} GB+` : 'n/a'}</div></div>
          </div>
        </section>

        {/* Tile 4: Platform-specific (Android = Battery & Thermal; Desktop = Display & Storage) */}
        <section className="tad-panel tad-s3 tad-tile">
          <div className="tad-head">
            <h3>{osId === 'android' ? 'Battery' : 'System'}</h3>
            <span className="tad-dev">{osId === 'android' ? battery.text : `${window.screen.width}×${window.screen.height}`}</span>
          </div>
          <div>
            <div className="tad-lbl">{osId === 'android' ? 'Charge' : 'Quota Used'}</div>
            <div className="tad-big">
              {osId === 'android' ? (battery.pct ?? '—') : storage.pct}
              <small>%</small>
            </div>
          </div>
          <Gauge value={fourthGaugeVal} tone="ok" />
          <div className="tad-stats">
            <div className="tad-stat"><div className="tad-lbl">Net</div><div className="v">{netText.split(' · ')[0]}</div></div>
            <div className="tad-stat"><div className="tad-lbl">Power</div><div className="v">{battery.pct != null ? `${battery.pct}%` : 'AC'}</div></div>
            <div className="tad-stat"><div className="tad-lbl">Screen</div><div className="v">{window.screen.width}p</div></div>
          </div>
        </section>

        {/* Middle Row: 8-col Live Timeline + 4-col Logical Core Map */}
        <section className="tad-panel tad-s8">
          <div className="tad-panel-h">
            <h3>Live Performance Timeline</h3>
            <span className="tad-src">60s window · {profile.name}</span>
          </div>
          <div className="tad-legend">
            <span><i style={{ background: '#0284c7' }} /> Frame Rate ({fps} FPS)</span>
            <span><i style={{ background: '#d97706' }} /> Event-Loop Lag ({lagMs} ms)</span>
          </div>
          <canvas ref={canvasRef} width={760} height={190} style={{ width: '100%', height: 190, borderRadius: 8, border: '1px solid var(--line)' }} />
        </section>

        <section className="tad-panel tad-s4">
          <div className="tad-panel-h">
            <h3>Cores</h3>
            <span className="tad-src">{cores} logical CPUs</span>
          </div>
          <div className="tad-cores" style={{ gridTemplateColumns: `repeat(${coreCols}, minmax(0, 1fr))` }}>
            {Array.from({ length: cores }, (_, i) => {
              const u = snapshot?.coreUtils[i];
              return (
                <div
                  key={i}
                  className={`tad-core ${u !== undefined ? 'lit' : ''}`}
                  style={u !== undefined ? { background: heatColor(u), borderColor: 'transparent' } : undefined}
                  title={`CPU ${i}: ${u !== undefined ? `${u.toFixed(0)} %` : 'Browser sandboxed'}`}
                >
                  <span>{i}</span>
                </div>
              );
            })}
          </div>
          <div className="tad-scale">
            <span>0 %</span>
            <i />
            <span>100 %</span>
          </div>
        </section>

        {/* Bottom Row: 6-col Read-Only Fans + 6-col Temperatures & Kernel */}
        <section className="tad-panel tad-s6">
          <div className="tad-panel-h">
            <h3>Fans (Read-Only)</h3>
            <span className="tad-src">{profile.fanSource}</span>
          </div>
          {snapshot && snapshot.fans.length > 0 ? (
            <div className="tad-fans">
              {snapshot.fans.map((f, i) => (
                <div key={i} className="tad-fan">
                  <FanRotor rpm={f.rpm} pwm={f.pwm} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{f.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>Read-only telemetry · control disabled</div>
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 13, textAlign: 'right' }}>
                    {f.rpm != null ? `${Math.round(f.rpm)} RPM` : ''}
                    {f.rpm != null && f.pwm != null ? ' · ' : ''}
                    {f.pwm != null ? `${Math.round(f.pwm)} %` : ''}
                  </div>
                  {f.pwm != null && (
                    <div className="tad-fan-bar">
                      <i style={{ width: `${Math.min(100, Math.max(0, f.pwm))}%` }} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="tad-fan">
              <FanRotor rpm={null} pwm={null} />
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                Browser sandbox hides raw fan RPM/PWM on <strong>{profile.name}</strong>. Import a read-only snapshot below to display live fan rotors &amp; speeds.
              </div>
              <span className="tad-tchip">n/a</span>
            </div>
          )}
        </section>

        <section className="tad-panel tad-s6">
          <div className="tad-panel-h">
            <h3>Temperatures &amp; Kernel</h3>
            <span className="tad-src">{snapshot?.kernel && snapshot.kernel !== '—' ? snapshot.kernel : osVer}</span>
          </div>
          {snapshot && snapshot.temps.length > 0 ? (
            <div className="tad-rows">
              {snapshot.temps.map((t, i) => {
                const cls = t.celsius >= 82 ? 'crit' : t.celsius >= 68 ? 'warn' : 'ok';
                return (
                  <div key={i} className="tad-row">
                    <span>{t.label}</span>
                    <span className={`tad-tchip ${cls}`}>{t.celsius.toFixed(1)} °C</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="tad-rows">
              <div className="tad-row"><span>OS / Platform</span><span className="tad-tchip">{osVer}</span></div>
              <div className="tad-row"><span>Architecture</span><span className="tad-tchip">{arch}</span></div>
              <div className="tad-row"><span>Browser Storage</span><span className="tad-tchip">{storage.text}</span></div>
              <div className="tad-row"><span>Network</span><span className="tad-tchip">{netText}</span></div>
            </div>
          )}
        </section>
      </div>

      {/* Single-platform collapsible read-only snapshot importer */}
      <details className="tad-details">
        <summary>Import {profile.name} Kernel, Temperatures &amp; Fan Snapshot (Read-Only)</summary>
        <p style={{ margin: '10px 0 8px', fontSize: 13, color: 'var(--muted)' }}>{profile.probeHint}</p>
        <pre className="cmd-box" style={{ fontSize: 12, marginBottom: 10 }}>{profile.probeCmd}</pre>
        <textarea
          className="code-area"
          style={{ minHeight: 96, marginBottom: 8 }}
          placeholder={`Paste ${profile.name} command output or tadashboard-probe --json...`}
          value={snapInput}
          onChange={(e) => {
            setSnapInput(e.target.value);
            setSnapshot(parseSnapshot(e.target.value));
          }}
        />
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <label className="btn" style={{ cursor: 'pointer' }}>
            Upload Snapshot File
            <input
              type="file"
              accept=".json,.txt,.log"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const txt = await f.text();
                setSnapInput(txt);
                setSnapshot(parseSnapshot(txt));
              }}
            />
          </label>
          {snapshot && (
            <button type="button" className="btn" onClick={() => { setSnapInput(''); setSnapshot(null); }}>
              Clear Snapshot
            </button>
          )}
        </div>
      </details>
    </div>
  );
}
