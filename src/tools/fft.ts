// Audio Spectrum Analyzer — Real-time FFT + Waterfall Spectrogram + Peak Hz/Note + PNG export.
import type { CleanupFn } from './mic';

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
function freqToNote(hz: number): string {
  if (hz < 20 || hz > 20000) return '—';
  const midi = Math.round(12 * Math.log2(hz / 440) + 69);
  const name = NOTES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${name}${octave}`;
}

export function mount(root: HTMLElement): CleanupFn {
  root.innerHTML = `
    <div class="toolbar">
      <button type="button" class="btn btn-primary" id="fft-mic">Start Live Mic</button>
      <label class="btn" for="fft-file" style="cursor:pointer">Open Local Audio File</label>
      <input type="file" id="fft-file" accept="audio/*" hidden />
      <select id="fft-size" class="lang-select" aria-label="FFT Size">
        <option value="512">FFT 512</option>
        <option value="1024">FFT 1024</option>
        <option value="2048" selected>FFT 2048</option>
        <option value="4096">FFT 4096</option>
        <option value="8192">FFT 8192</option>
      </select>
      <button type="button" class="btn" id="fft-export">Export PNG</button>
    </div>

    <div class="stat-row">
      <div class="stat-card"><div class="stat-label">Peak Frequency</div><div class="stat-val" id="fft-peak-hz">— Hz</div></div>
      <div class="stat-card"><div class="stat-label">Musical Note</div><div class="stat-val" id="fft-note">—</div></div>
      <div class="stat-card"><div class="stat-label">Peak Magnitude</div><div class="stat-val" id="fft-mag">— dB</div></div>
      <div class="stat-card"><div class="stat-label">Sample Rate</div><div class="stat-val" id="fft-sr">—</div></div>
    </div>

    <div id="fft-audio-wrap" style="margin-bottom:12px"></div>
    <canvas class="viz-canvas" id="fft-spec" width="960" height="240"></canvas>
    <div style="margin-top:10px;font-size:12px;color:var(--muted);font-weight:700;text-transform:uppercase;letter-spacing:.05em">Waterfall Spectrogram</div>
    <canvas class="viz-canvas" id="fft-fall" width="960" height="160" style="height:160px;margin-top:6px"></canvas>
    <p class="status-msg" id="fft-status"></p>
  `;

  const micBtn = root.querySelector('#fft-mic') as HTMLButtonElement;
  const fileInput = root.querySelector('#fft-file') as HTMLInputElement;
  const fftSel = root.querySelector('#fft-size') as HTMLSelectElement;
  const exportBtn = root.querySelector('#fft-export') as HTMLButtonElement;
  const hzEl = root.querySelector('#fft-peak-hz') as HTMLElement;
  const noteEl = root.querySelector('#fft-note') as HTMLElement;
  const magEl = root.querySelector('#fft-mag') as HTMLElement;
  const srEl = root.querySelector('#fft-sr') as HTMLElement;
  const audioWrap = root.querySelector('#fft-audio-wrap') as HTMLElement;
  const specCanvas = root.querySelector('#fft-spec') as HTMLCanvasElement;
  const fallCanvas = root.querySelector('#fft-fall') as HTMLCanvasElement;
  const sCtx = specCanvas.getContext('2d')!;
  const fCtx = fallCanvas.getContext('2d')!;
  const statusEl = root.querySelector('#fft-status') as HTMLElement;

  let stream: MediaStream | null = null;
  let audioCtx: AudioContext | null = null;
  let analyser: AnalyserNode | null = null;
  let rafId = 0;
  let fileUrl: string | null = null;

  const stop = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    audioCtx?.close().catch(() => {});
    audioCtx = null;
    analyser = null;
    micBtn.textContent = 'Start Live Mic';
    micBtn.classList.remove('btn-danger');
    micBtn.classList.add('btn-primary');
  };

  const runLoop = () => {
    if (!analyser || !audioCtx) return;
    const bins = analyser.frequencyBinCount;
    const freqData = new Uint8Array(bins);
    const sr = audioCtx.sampleRate;
    srEl.textContent = `${(sr / 1000).toFixed(1)} kHz`;

    const draw = () => {
      if (!analyser) return;
      analyser.getByteFrequencyData(freqData);

      // Peak detection
      let maxVal = 0;
      let maxIdx = 0;
      for (let i = 1; i < bins; i++) {
        if (freqData[i] > maxVal) {
          maxVal = freqData[i];
          maxIdx = i;
        }
      }
      const peakHz = (maxIdx * sr) / (bins * 2);
      hzEl.textContent = maxVal > 10 ? `${peakHz.toFixed(1)} Hz` : '— Hz';
      noteEl.textContent = maxVal > 10 ? freqToNote(peakHz) : '—';
      magEl.textContent = maxVal > 0 ? `${((maxVal / 255) * 100 - 100).toFixed(0)} dB` : '— dB';

      // Spectrum bars
      const w = specCanvas.width;
      const h = specCanvas.height;
      sCtx.fillStyle = '#060b14';
      sCtx.fillRect(0, 0, w, h);

      const barCount = Math.min(bins, 240);
      const barW = w / barCount;
      for (let i = 0; i < barCount; i++) {
        const idx = Math.floor((i / barCount) * (bins * 0.75));
        const v = freqData[idx] / 255;
        const bh = v * (h - 24);
        const hue = 200 - v * 160;
        sCtx.fillStyle = `hsl(${hue}, 90%, 56%)`;
        sCtx.fillRect(i * barW, h - 18 - bh, Math.max(1, barW - 1), bh);
      }
      // Frequency axis labels
      sCtx.fillStyle = '#64748b';
      sCtx.font = '11px monospace';
      const maxShownHz = (sr / 2) * 0.75;
      for (let k = 0; k <= 5; k++) {
        const x = (k / 5) * (w - 40) + 4;
        const hz = (k / 5) * maxShownHz;
        sCtx.fillText(hz >= 1000 ? `${(hz / 1000).toFixed(1)}k` : `${Math.round(hz)}Hz`, x, h - 4);
      }

      // Waterfall spectrogram (scroll down 2px)
      const fw = fallCanvas.width;
      const fh = fallCanvas.height;
      fCtx.drawImage(fallCanvas, 0, 0, fw, fh - 2, 0, 2, fw, fh - 2);
      for (let i = 0; i < barCount; i++) {
        const idx = Math.floor((i / barCount) * (bins * 0.75));
        const v = freqData[idx] / 255;
        const light = Math.round(v * 58);
        const hue = 240 - v * 210;
        fCtx.fillStyle = `hsl(${hue}, 95%, ${light}%)`;
        fCtx.fillRect(i * (fw / barCount), 0, Math.ceil(fw / barCount), 2);
      }

      rafId = requestAnimationFrame(draw);
    };
    draw();
  };

  micBtn.addEventListener('click', async () => {
    if (stream) {
      stop();
      return;
    }
    stop();
    audioWrap.innerHTML = '';
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioCtx = new AudioContext();
      const src = audioCtx.createMediaStreamSource(stream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = Number(fftSel.value);
      analyser.smoothingTimeConstant = 0.75;
      src.connect(analyser);
      micBtn.textContent = 'Stop Live Mic';
      micBtn.classList.remove('btn-primary');
      micBtn.classList.add('btn-danger');
      statusEl.textContent = 'Analyzing live microphone input locally.';
      statusEl.className = 'status-msg status-ok';
      runLoop();
    } catch (err) {
      statusEl.textContent = `Mic error: ${(err as Error).message}`;
      statusEl.className = 'status-msg status-err';
    }
  });

  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    stop();
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    fileUrl = URL.createObjectURL(file);
    audioWrap.innerHTML = `<audio id="fft-player" controls src="${fileUrl}" style="width:100%"></audio>`;
    const audioEl = audioWrap.querySelector('#fft-player') as HTMLAudioElement;
    audioEl.addEventListener(
      'play',
      () => {
        if (!audioCtx) {
          audioCtx = new AudioContext();
          const src = audioCtx.createMediaElementSource(audioEl);
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = Number(fftSel.value);
          src.connect(analyser);
          analyser.connect(audioCtx.destination);
          runLoop();
        } else if (audioCtx.state === 'suspended') {
          audioCtx.resume();
        }
      },
      { once: false }
    );
    statusEl.textContent = `Loaded local file: ${file.name} — press Play to analyze.`;
    statusEl.className = 'status-msg status-ok';
  });

  fftSel.addEventListener('change', () => {
    if (analyser) analyser.fftSize = Number(fftSel.value);
  });

  exportBtn.addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = specCanvas.toDataURL('image/png');
    a.download = 'spectrum-fft.png';
    a.click();
  });

  return () => {
    stop();
    if (fileUrl) URL.revokeObjectURL(fileUrl);
  };
}
