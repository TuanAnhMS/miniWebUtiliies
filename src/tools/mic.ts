// Online Microphone Tester — 100% browser-only Web Audio API + local MediaRecorder playback.

export type CleanupFn = () => void;

export function mount(root: HTMLElement): CleanupFn {
  root.innerHTML = `
    <div class="toolbar">
      <button type="button" class="btn btn-primary" id="mic-toggle">Start Microphone</button>
      <select id="mic-device" class="lang-select" aria-label="Microphone device" style="max-width:260px">
        <option value="">Default Microphone</option>
      </select>
      <button type="button" class="btn" id="mic-reset">Reset Peaks</button>
      <button type="button" class="btn" id="mic-rec" disabled>Record 5s Local Test</button>
    </div>

    <div class="stat-row">
      <div class="stat-card"><div class="stat-label">RMS Level</div><div class="stat-val" id="stat-rms">-∞ dBFS</div></div>
      <div class="stat-card"><div class="stat-label">Peak Level</div><div class="stat-val" id="stat-peak">-∞ dBFS</div></div>
      <div class="stat-card"><div class="stat-label">Max Hold</div><div class="stat-val" id="stat-hold">-∞ dBFS</div></div>
      <div class="stat-card"><div class="stat-label">Clipping</div><div class="stat-val" id="stat-clip">0</div></div>
      <div class="stat-card"><div class="stat-label">Sample Rate</div><div class="stat-val" id="stat-rate">—</div></div>
    </div>

    <div class="meter-bar"><div class="meter-fill" id="mic-meter"></div></div>
    <canvas class="viz-canvas" id="mic-wave" width="900" height="220"></canvas>
    <div id="mic-playback" style="margin-top:14px"></div>
    <p class="status-msg" id="mic-status"></p>
  `;

  const toggleBtn = root.querySelector('#mic-toggle') as HTMLButtonElement;
  const deviceSel = root.querySelector('#mic-device') as HTMLSelectElement;
  const resetBtn = root.querySelector('#mic-reset') as HTMLButtonElement;
  const recBtn = root.querySelector('#mic-rec') as HTMLButtonElement;
  const rmsEl = root.querySelector('#stat-rms') as HTMLElement;
  const peakEl = root.querySelector('#stat-peak') as HTMLElement;
  const holdEl = root.querySelector('#stat-hold') as HTMLElement;
  const clipEl = root.querySelector('#stat-clip') as HTMLElement;
  const rateEl = root.querySelector('#stat-rate') as HTMLElement;
  const meterEl = root.querySelector('#mic-meter') as HTMLElement;
  const canvas = root.querySelector('#mic-wave') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const playbackEl = root.querySelector('#mic-playback') as HTMLElement;
  const statusEl = root.querySelector('#mic-status') as HTMLElement;

  let stream: MediaStream | null = null;
  let audioCtx: AudioContext | null = null;
  let rafId = 0;
  let maxHold = -Infinity;
  let clipCount = 0;
  let recorder: MediaRecorder | null = null;
  let blobUrl: string | null = null;

  const populateDevices = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const mics = devices.filter((d) => d.kind === 'audioinput');
      const current = deviceSel.value;
      deviceSel.innerHTML =
        `<option value="">Default Microphone</option>` +
        mics.map((m, i) => `<option value="${m.deviceId}">${m.label || `Microphone ${i + 1}`}</option>`).join('');
      if (current) deviceSel.value = current;
    } catch {}
  };

  const stop = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    recorder = null;
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    audioCtx?.close().catch(() => {});
    audioCtx = null;
    toggleBtn.textContent = 'Start Microphone';
    toggleBtn.classList.remove('btn-danger');
    toggleBtn.classList.add('btn-primary');
    recBtn.disabled = true;
    meterEl.style.width = '0%';
  };

  const start = async () => {
    stop();
    statusEl.textContent = '';
    statusEl.className = 'status-msg';
    try {
      const constraints: MediaStreamConstraints = {
        audio: {
          deviceId: deviceSel.value ? { exact: deviceSel.value } : undefined,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      };
      stream = await navigator.mediaDevices.getUserMedia(constraints);
      await populateDevices();

      audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);

      rateEl.textContent = `${(audioCtx.sampleRate / 1000).toFixed(1)} kHz`;
      toggleBtn.textContent = 'Stop Microphone';
      toggleBtn.classList.remove('btn-primary');
      toggleBtn.classList.add('btn-danger');
      recBtn.disabled = false;
      statusEl.textContent = 'Microphone active (100% local — nothing is recorded or sent unless you click Record).';
      statusEl.className = 'status-msg status-ok';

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
        if (peakDb > maxHold) maxHold = peakDb;
        if (clipped) clipCount++;

        rmsEl.textContent = isFinite(rmsDb) ? `${rmsDb.toFixed(1)} dBFS` : '-∞ dBFS';
        peakEl.textContent = isFinite(peakDb) ? `${peakDb.toFixed(1)} dBFS` : '-∞ dBFS';
        holdEl.textContent = isFinite(maxHold) ? `${maxHold.toFixed(1)} dBFS` : '-∞ dBFS';
        clipEl.textContent = String(clipCount);
        clipEl.style.color = clipCount > 0 ? 'var(--crit)' : '';

        const pct = Math.max(0, Math.min(100, ((rmsDb + 60) / 60) * 100));
        meterEl.style.width = `${isFinite(pct) ? pct : 0}%`;

        // Draw waveform
        const w = canvas.width;
        const h = canvas.height;
        ctx.fillStyle = '#060b14';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();

        ctx.strokeStyle = clipped ? '#ef4444' : '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const step = w / buf.length;
        for (let i = 0; i < buf.length; i++) {
          const x = i * step;
          const y = h / 2 - buf[i] * (h * 0.44);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        rafId = requestAnimationFrame(tick);
      };
      tick();
    } catch (err) {
      statusEl.textContent = `Could not access microphone: ${(err as Error).message}`;
      statusEl.className = 'status-msg status-err';
      stop();
    }
  };

  toggleBtn.addEventListener('click', () => (stream ? stop() : start()));
  deviceSel.addEventListener('change', () => {
    if (stream) start();
  });
  resetBtn.addEventListener('click', () => {
    maxHold = -Infinity;
    clipCount = 0;
    holdEl.textContent = '-∞ dBFS';
    clipEl.textContent = '0';
    clipEl.style.color = '';
  });

  recBtn.addEventListener('click', () => {
    if (!stream || typeof MediaRecorder === 'undefined') return;
    const chunks: Blob[] = [];
    recorder = new MediaRecorder(stream);
    recBtn.disabled = true;
    recBtn.textContent = 'Recording (5s)...';
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = () => {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      const blob = new Blob(chunks, { type: recorder?.mimeType || 'audio/webm' });
      blobUrl = URL.createObjectURL(blob);
      playbackEl.innerHTML = `<audio controls src="${blobUrl}" style="width:100%"></audio>`;
      recBtn.disabled = !stream;
      recBtn.textContent = 'Record 5s Local Test';
    };
    recorder.start();
    setTimeout(() => {
      if (recorder && recorder.state === 'recording') recorder.stop();
    }, 5000);
  });

  populateDevices();

  return () => {
    stop();
    if (blobUrl) URL.revokeObjectURL(blobUrl);
  };
}
