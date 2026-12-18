// FFmpeg Command Builder — Visual generator for common video/audio tasks.
import type { CleanupFn } from './mic';

type PresetId = 'compress' | 'trim' | 'resize' | 'audio' | 'gif' | 'mute';

export function mount(root: HTMLElement): CleanupFn {
  root.innerHTML = `
    <div class="toolbar" id="ff-presets">
      <button type="button" class="btn active" data-p="compress">Compress MP4</button>
      <button type="button" class="btn" data-p="trim">Trim / Cut Clip</button>
      <button type="button" class="btn" data-p="resize">Resize / Scale</button>
      <button type="button" class="btn" data-p="audio">Extract Audio</button>
      <button type="button" class="btn" data-p="gif">Video → GIF</button>
      <button type="button" class="btn" data-p="mute">Remove Audio</button>
    </div>

    <div class="field-grid">
      <div class="field"><label for="ff-in">Input File</label><input id="ff-in" value="input.mp4" /></div>
      <div class="field"><label for="ff-out">Output File</label><input id="ff-out" value="output.mp4" /></div>
      <div class="field" id="wrap-codec">
        <label for="ff-codec">Video Codec</label>
        <select id="ff-codec">
          <option value="libx264" selected>H.264 (libx264 — universal)</option>
          <option value="libx265">H.265 / HEVC (libx265 — smaller)</option>
          <option value="libaom-av1">AV1 (libaom-av1 — smallest)</option>
          <option value="copy">Stream Copy (no re-encode)</option>
        </select>
      </div>
      <div class="field" id="wrap-crf">
        <label for="ff-crf">Quality CRF: <span id="ff-crf-val">23</span></label>
        <input id="ff-crf" type="range" min="16" max="36" value="23" />
      </div>
      <div class="field" id="wrap-scale">
        <label for="ff-scale">Resolution</label>
        <select id="ff-scale">
          <option value="">Original</option>
          <option value="1920:-2">1080p (1920w)</option>
          <option value="1280:-2">720p (1280w)</option>
          <option value="854:-2">480p (854w)</option>
          <option value="640:-2">640px wide (GIF)</option>
        </select>
      </div>
      <div class="field" id="wrap-ss"><label for="ff-ss">Start Time (-ss)</label><input id="ff-ss" placeholder="00:00:10" /></div>
      <div class="field" id="wrap-to"><label for="ff-to">End Time (-to)</label><input id="ff-to" placeholder="00:00:35" /></div>
      <div class="field" id="wrap-ab">
        <label for="ff-ab">Audio Format / Bitrate</label>
        <select id="ff-ab">
          <option value="aac:128k" selected>AAC 128 kbps</option>
          <option value="aac:192k">AAC 192 kbps</option>
          <option value="libmp3lame:192k">MP3 192 kbps</option>
          <option value="libmp3lame:320k">MP3 320 kbps</option>
          <option value="pcm_s16le:">WAV (Uncompressed PCM)</option>
          <option value="flac:">FLAC (Lossless)</option>
        </select>
      </div>
    </div>

    <div class="field" style="margin-bottom:12px">
      <label>Generated FFmpeg Command</label>
      <pre class="cmd-box" id="ff-cmd"></pre>
    </div>

    <div class="toolbar">
      <button type="button" class="btn btn-primary" id="ff-copy">Copy Command</button>
    </div>
    <p class="status-msg" id="ff-status"></p>
  `;

  let preset: PresetId = 'compress';
  const $ = <T extends HTMLElement>(s: string) => root.querySelector(s) as T;

  const inEl = $<HTMLInputElement>('#ff-in');
  const outEl = $<HTMLInputElement>('#ff-out');
  const codecEl = $<HTMLSelectElement>('#ff-codec');
  const crfEl = $<HTMLInputElement>('#ff-crf');
  const crfVal = $<HTMLElement>('#ff-crf-val');
  const scaleEl = $<HTMLSelectElement>('#ff-scale');
  const ssEl = $<HTMLInputElement>('#ff-ss');
  const toEl = $<HTMLInputElement>('#ff-to');
  const abEl = $<HTMLSelectElement>('#ff-ab');
  const cmdEl = $<HTMLElement>('#ff-cmd');
  const statusEl = $<HTMLElement>('#ff-status');

  const quote = (s: string) => (/\s/.test(s) ? `"${s}"` : s || 'input.mp4');

  const build = () => {
    crfVal.textContent = crfEl.value;
    const parts: string[] = ['ffmpeg'];
    if (ssEl.value.trim()) parts.push('-ss', ssEl.value.trim());
    if (toEl.value.trim()) parts.push('-to', toEl.value.trim());
    parts.push('-i', quote(inEl.value.trim()));

    if (preset === 'gif') {
      const w = scaleEl.value || '640:-1';
      parts.push('-vf', `"fps=12,scale=${w.replace('-2', '-1')}:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse"`);
      parts.push('-loop', '0');
    } else if (preset === 'audio') {
      const [ac, br] = abEl.value.split(':');
      parts.push('-vn', '-c:a', ac);
      if (br) parts.push('-b:a', br);
    } else if (preset === 'mute') {
      parts.push('-c:v', 'copy', '-an');
    } else {
      const codec = codecEl.value;
      if (scaleEl.value && codec !== 'copy') parts.push('-vf', `scale=${scaleEl.value}`);
      parts.push('-c:v', codec);
      if (codec !== 'copy') {
        parts.push('-crf', crfEl.value);
        if (codec === 'libx264' || codec === 'libx265') parts.push('-preset', 'medium');
        parts.push('-movflags', '+faststart');
        const [ac, br] = abEl.value.split(':');
        parts.push('-c:a', ac);
        if (br) parts.push('-b:a', br);
      } else {
        parts.push('-c:a', 'copy');
      }
    }

    parts.push(quote(outEl.value.trim()));
    cmdEl.textContent = parts.join(' ');
  };

  const applyPreset = (p: PresetId) => {
    preset = p;
    root.querySelectorAll('#ff-presets .btn').forEach((b) => b.classList.toggle('active', (b as HTMLElement).dataset.p === p));
    if (p === 'compress') {
      codecEl.value = 'libx264';
      crfEl.value = '24';
      scaleEl.value = '';
      outEl.value = 'compressed.mp4';
    } else if (p === 'trim') {
      codecEl.value = 'copy';
      ssEl.value = ssEl.value || '00:00:05';
      toEl.value = toEl.value || '00:00:25';
      outEl.value = 'trimmed.mp4';
    } else if (p === 'resize') {
      codecEl.value = 'libx264';
      scaleEl.value = '1280:-2';
      outEl.value = 'resized_720p.mp4';
    } else if (p === 'audio') {
      abEl.value = 'libmp3lame:192k';
      outEl.value = 'audio.mp3';
    } else if (p === 'gif') {
      scaleEl.value = '640:-2';
      outEl.value = 'clip.gif';
    } else if (p === 'mute') {
      outEl.value = 'muted.mp4';
    }
    build();
  };

  root.querySelectorAll<HTMLButtonElement>('#ff-presets .btn').forEach((b) => {
    b.addEventListener('click', () => applyPreset(b.dataset.p as PresetId));
  });
  [inEl, outEl, codecEl, crfEl, scaleEl, ssEl, toEl, abEl].forEach((el) => el.addEventListener('input', build));

  root.querySelector('#ff-copy')!.addEventListener('click', async () => {
    await navigator.clipboard.writeText(cmdEl.textContent ?? '');
    statusEl.textContent = 'FFmpeg command copied to clipboard!';
    statusEl.className = 'status-msg status-ok';
  });

  build();
  return () => {};
}
