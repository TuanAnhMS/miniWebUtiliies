import { useMemo, useState } from 'react';

const SAMPLE_MD = `# Project Notes

Write **Markdown** on the left and see a clean live preview on the right.

## Highlights
- 100% browser-only — zero uploads
- Click **Print / Save PDF** to export cleanly
- Supports \`inline code\`, lists, and blockquotes

> Fast, simple, and distraction-free.
`;

function mdToHtml(md: string): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const inline = (s: string) =>
    esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

  const lines = md.split(/\r?\n/);
  const out: string[] = [];
  let inList = false;
  let inCode = false;
  for (const line of lines) {
    if (line.startsWith('```')) {
      out.push(inCode ? '</code></pre>' : '<pre class="cmd-box"><code>');
      inCode = !inCode;
      continue;
    }
    if (inCode) {
      out.push(`${esc(line)}\n`);
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`<li>${inline(line.replace(/^[-*]\s+/, ''))}</li>`);
      continue;
    }
    if (inList) { out.push('</ul>'); inList = false; }
    if (line.startsWith('### ')) out.push(`<h3>${inline(line.slice(4))}</h3>`);
    else if (line.startsWith('## ')) out.push(`<h2>${inline(line.slice(3))}</h2>`);
    else if (line.startsWith('# ')) out.push(`<h1>${inline(line.slice(2))}</h1>`);
    else if (line.startsWith('> ')) out.push(`<blockquote style="border-left:3px solid var(--accent);margin:8px 0;padding:4px 12px;color:var(--muted)">${inline(line.slice(2))}</blockquote>`);
    else if (line.trim() === '') out.push('');
    else out.push(`<p>${inline(line)}</p>`);
  }
  if (inList) out.push('</ul>');
  if (inCode) out.push('</code></pre>');
  return out.join('\n');
}

export default function MdTool() {
  const [md, setMd] = useState(SAMPLE_MD);
  const html = useMemo(() => mdToHtml(md), [md]);
  const words = useMemo(() => md.trim().split(/\s+/).filter(Boolean).length, [md]);

  const downloadMd = () => {
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = 'document.md';
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  return (
    <>
      <div className="toolbar">
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>Print / Save PDF</button>
        <button type="button" className="btn" onClick={downloadMd}>Download .md</button>
        <button type="button" className="btn" onClick={() => void navigator.clipboard.writeText(html)}>Copy HTML</button>
        <span className="slug-pill">{words} words · {md.length} chars</span>
      </div>
      <div className="split-2">
        <div className="field"><label>Markdown</label><textarea className="code-area" style={{ minHeight: 340 }} value={md} onChange={(e) => setMd(e.target.value)} /></div>
        <div className="field">
          <label>Live Preview</label>
          <div className="prose-card" style={{ minHeight: 340 }} dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </div>
    </>
  );
}
