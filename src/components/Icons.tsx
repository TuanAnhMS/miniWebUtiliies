// 31 bespoke duotone SVG icons (one unique icon per tool) + crisp UI icons.
// Uses currentColor with subtle translucent fills for a bright, modern look.

const ICONS: Record<string, string> = {
  // ---- 31 Bespoke Tool Icons (keyed by tool slug) ----
  mic:
    '<rect x="9" y="2" width="6" height="11" rx="3" fill="currentColor" fill-opacity=".2"/>' +
    '<rect x="9" y="2" width="6" height="11" rx="3"/>' +
    '<path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8"/>',

  fft:
    '<rect x="3" y="13" width="3" height="8" rx="1" fill="currentColor" fill-opacity=".25"/>' +
    '<rect x="8.5" y="7" width="3" height="14" rx="1" fill="currentColor" fill-opacity=".3"/>' +
    '<rect x="14" y="3" width="3" height="18" rx="1" fill="currentColor" fill-opacity=".35"/>' +
    '<rect x="19.5" y="9" width="2.5" height="12" rx="1" fill="currentColor" fill-opacity=".2"/>' +
    '<path d="M3 13h3v8H3zM8.5 7h3v14h-3zM14 3h3v18h-3zM19.5 9H22v12h-2.5z"/>',

  json:
    '<path d="M8 3H6a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h2"/>' +
    '<path d="M16 3h2a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-2"/>' +
    '<circle cx="10" cy="12" r="1.2" fill="currentColor"/><circle cx="14" cy="12" r="1.2" fill="currentColor"/>',

  csv:
    '<rect x="3" y="3" width="18" height="18" rx="3" fill="currentColor" fill-opacity=".14"/>' +
    '<rect x="3" y="3" width="18" height="6" rx="2" fill="currentColor" fill-opacity=".25"/>' +
    '<rect x="3" y="3" width="18" height="18" rx="3"/>' +
    '<path d="M3 9h18M3 15h18M9 9v12M15 9v12"/>',

  ffmpeg:
    '<rect x="2" y="4" width="20" height="16" rx="3" fill="currentColor" fill-opacity=".16"/>' +
    '<rect x="2" y="4" width="20" height="16" rx="3"/>' +
    '<path d="M7 4v16M17 4v16M2 9h5M2 15h5M17 9h5M17 15h5"/>' +
    '<polygon points="10.5,9.5 14.5,12 10.5,14.5" fill="currentColor"/>',

  sys:
    '<path d="M4 17a8 8 0 0 1 16 0" fill="currentColor" fill-opacity=".15"/>' +
    '<path d="M4 17a8 8 0 0 1 16 0M3 17h18"/>' +
    '<path d="M12 17l4.5-6"/>' +
    '<circle cx="12" cy="17" r="2" fill="currentColor"/>' +
    '<path d="M7 10l1.2 1.2M12 7v1.8M17 10l-1.2 1.2"/>',

  img:
    '<rect x="3" y="4" width="18" height="16" rx="3" fill="currentColor" fill-opacity=".14"/>' +
    '<rect x="3" y="4" width="18" height="16" rx="3"/>' +
    '<circle cx="8.5" cy="9.5" r="2" fill="currentColor" fill-opacity=".35"/>' +
    '<circle cx="8.5" cy="9.5" r="2"/>' +
    '<path d="M21 16l-5-5-6 6-2.5-2.5L3 19"/>',

  pdf:
    '<path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="currentColor" fill-opacity=".16"/>' +
    '<path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/>' +
    '<path d="M14 2v6h6"/>' +
    '<path d="M8 14h2.5a1.5 1.5 0 0 0 0-3H8v6M14 11h2a2 2 0 0 1 0 4h-2z"/>',

  qr:
    '<rect x="3" y="3" width="7" height="7" rx="1.5" fill="currentColor" fill-opacity=".2"/>' +
    '<rect x="14" y="3" width="7" height="7" rx="1.5" fill="currentColor" fill-opacity=".2"/>' +
    '<rect x="3" y="14" width="7" height="7" rx="1.5" fill="currentColor" fill-opacity=".2"/>' +
    '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>' +
    '<rect x="5.5" y="5.5" width="2" height="2" fill="currentColor"/><rect x="16.5" y="5.5" width="2" height="2" fill="currentColor"/><rect x="5.5" y="16.5" width="2" height="2" fill="currentColor"/>' +
    '<path d="M14 14h3v3h-3zM19 14h2v2h-2zM14 19h2v2h-2zM18 18h3v3h-3z"/>',

  time:
    '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".16"/>' +
    '<circle cx="12" cy="12" r="9"/>' +
    '<polyline points="12 7 12 12 15.5 14"/>' +
    '<path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21"/>',

  pass:
    '<rect x="4" y="10" width="16" height="11" rx="3" fill="currentColor" fill-opacity=".18"/>' +
    '<rect x="4" y="10" width="16" height="11" rx="3"/>' +
    '<path d="M8 10V7a4 4 0 0 1 8 0v3"/>' +
    '<circle cx="9" cy="15.5" r="1" fill="currentColor"/><circle cx="12" cy="15.5" r="1" fill="currentColor"/><circle cx="15" cy="15.5" r="1" fill="currentColor"/>',

  regex:
    '<circle cx="6.5" cy="17.5" r="2.5" fill="currentColor" fill-opacity=".35"/>' +
    '<circle cx="6.5" cy="17.5" r="2.5"/>' +
    '<path d="M15 4v10M10.7 6.5l8.6 5M19.3 6.5l-8.6 5"/>' +
    '<path d="M14 19h7"/>',

  log:
    '<rect x="3" y="3" width="18" height="18" rx="3" fill="currentColor" fill-opacity=".14"/>' +
    '<rect x="3" y="3" width="18" height="18" rx="3"/>' +
    '<path d="M7 8h10M7 12h6M7 16h8"/>' +
    '<circle cx="16.5" cy="12" r="1.5" fill="currentColor"/>',

  jwt:
    '<polygon points="12,2 20,6.5 20,17.5 12,22 4,17.5 4,6.5" fill="currentColor" fill-opacity=".16"/>' +
    '<polygon points="12,2 20,6.5 20,17.5 12,22 4,17.5 4,6.5"/>' +
    '<circle cx="12" cy="12" r="2.5" fill="currentColor" fill-opacity=".35"/>' +
    '<path d="M12 6v3.5M12 14.5V18M6.8 9l3 1.7M14.2 13.3l3 1.7M17.2 9l-3 1.7M9.8 13.3l-3 1.7"/>',

  diff:
    '<rect x="3" y="3" width="8" height="18" rx="2" fill="currentColor" fill-opacity=".14"/>' +
    '<rect x="13" y="3" width="8" height="18" rx="2" fill="currentColor" fill-opacity=".22"/>' +
    '<rect x="3" y="3" width="8" height="18" rx="2"/><rect x="13" y="3" width="8" height="18" rx="2"/>' +
    '<path d="M5.5 9h3M5.5 13h3M15.5 9h3M17 7.5v3M15.5 14h3"/>',

  cron:
    '<rect x="3" y="5" width="18" height="16" rx="3" fill="currentColor" fill-opacity=".14"/>' +
    '<rect x="3" y="5" width="18" height="16" rx="3"/>' +
    '<path d="M8 3v4M16 3v4M3 10h18"/>' +
    '<path d="M12 13v2.5l2 1.2"/>',

  ip:
    '<circle cx="12" cy="5" r="2.5" fill="currentColor" fill-opacity=".25"/>' +
    '<circle cx="5" cy="19" r="2.5" fill="currentColor" fill-opacity=".25"/>' +
    '<circle cx="19" cy="19" r="2.5" fill="currentColor" fill-opacity=".25"/>' +
    '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/>' +
    '<path d="M12 7.5V12M12 12H5v4.5M12 12h7v4.5"/>',

  webrtc:
    '<rect x="2" y="6" width="14" height="12" rx="2.5" fill="currentColor" fill-opacity=".18"/>' +
    '<rect x="2" y="6" width="14" height="12" rx="2.5"/>' +
    '<path d="M16 10l6-3v10l-6-3z" fill="currentColor" fill-opacity=".25"/>' +
    '<path d="M16 10l6-3v10l-6-3z"/>' +
    '<circle cx="7" cy="12" r="2" fill="currentColor"/>',

  sip:
    '<rect x="3" y="4" width="6" height="4" rx="1" fill="currentColor" fill-opacity=".25"/>' +
    '<rect x="15" y="4" width="6" height="4" rx="1" fill="currentColor" fill-opacity=".25"/>' +
    '<rect x="3" y="4" width="6" height="4" rx="1"/><rect x="15" y="4" width="6" height="4" rx="1"/>' +
    '<path d="M6 8v12M18 8v12M6 12h12m-3-2 3 2-3 2M18 17H6m3-2-3 2 3 2"/>',

  speaker:
    '<polygon points="4,9 9,9 14,5 14,19 9,15 4,15" fill="currentColor" fill-opacity=".22"/>' +
    '<polygon points="4,9 9,9 14,5 14,19 9,15 4,15"/>' +
    '<path d="M17.5 8.5a5 5 0 0 1 0 7M20 6a8.5 8.5 0 0 1 0 12"/>',

  tone:
    '<path d="M2 12c2-7 4-7 6 0s4 7 6 0 4-7 6 0 2 4 2 0" fill="none"/>' +
    '<circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/>' +
    '<path d="M2 18h20" stroke-opacity=".35"/>',

  srt:
    '<rect x="2" y="5" width="20" height="14" rx="3" fill="currentColor" fill-opacity=".16"/>' +
    '<rect x="2" y="5" width="20" height="14" rx="3"/>' +
    '<path d="M6 12h4M13 12h5M6 15.5h7M16 15.5h2"/>',

  audio:
    '<circle cx="8" cy="17" r="3" fill="currentColor" fill-opacity=".28"/>' +
    '<circle cx="18" cy="15" r="3" fill="currentColor" fill-opacity=".28"/>' +
    '<circle cx="8" cy="17" r="3"/><circle cx="18" cy="15" r="3"/>' +
    '<path d="M11 17V5l10-2v12M11 9l10-2"/>',

  media:
    '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".16"/>' +
    '<circle cx="12" cy="12" r="9"/>' +
    '<polygon points="10,8.5 16.5,12 10,15.5" fill="currentColor"/>',

  svg:
    '<polygon points="12,3 21,19 3,19" fill="currentColor" fill-opacity=".16"/>' +
    '<polygon points="12,3 21,19 3,19"/>' +
    '<circle cx="12" cy="3" r="1.8" fill="currentColor"/><circle cx="21" cy="19" r="1.8" fill="currentColor"/><circle cx="3" cy="19" r="1.8" fill="currentColor"/>',

  color:
    '<path d="M12 3a9 9 0 1 0 0 18 2.2 2.2 0 0 0 2.2-2.2c0-.6-.2-1.1-.6-1.5-.4-.4-.6-.9-.6-1.5A2 2 0 0 1 15 13.8h2.2A4.8 4.8 0 0 0 22 9a9 9 0 0 0-10-6z" fill="currentColor" fill-opacity=".16"/>' +
    '<path d="M12 3a9 9 0 1 0 0 18 2.2 2.2 0 0 0 2.2-2.2c0-.6-.2-1.1-.6-1.5-.4-.4-.6-.9-.6-1.5A2 2 0 0 1 15 13.8h2.2A4.8 4.8 0 0 0 22 9a9 9 0 0 0-10-6z"/>' +
    '<circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10.5" cy="7.5" r="1.2" fill="currentColor"/><circle cx="15" cy="8" r="1.2" fill="currentColor"/>',

  sql:
    '<ellipse cx="12" cy="5.5" rx="8" ry="3" fill="currentColor" fill-opacity=".25"/>' +
    '<path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13" fill="currentColor" fill-opacity=".12"/>' +
    '<ellipse cx="12" cy="5.5" rx="8" ry="3"/>' +
    '<path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',

  api:
    '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill="currentColor" fill-opacity=".22"/>' +
    '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',

  md:
    '<rect x="2" y="5" width="20" height="14" rx="2.5" fill="currentColor" fill-opacity=".14"/>' +
    '<rect x="2" y="5" width="20" height="14" rx="2.5"/>' +
    '<path d="M6 15V9l3 3.5L12 9v6M16.5 9v6m-2-2 2 2 2-2"/>',

  unit:
    '<rect x="3" y="7" width="18" height="10" rx="2.5" fill="currentColor" fill-opacity=".16"/>' +
    '<rect x="3" y="7" width="18" height="10" rx="2.5"/>' +
    '<path d="M7 7v4M10.5 7v2.5M14 7v4M17.5 7v2.5"/>',

  expense:
    '<rect x="3" y="5" width="18" height="14" rx="3" fill="currentColor" fill-opacity=".16"/>' +
    '<rect x="3" y="5" width="18" height="14" rx="3"/>' +
    '<path d="M16 11h5v4h-5a2 2 0 0 1 0-4z" fill="currentColor" fill-opacity=".28"/>' +
    '<path d="M16 11h5v4h-5a2 2 0 0 1 0-4zM3 9h14"/>',

  // ---- Category & UI Icons ----
  wave: '<path d="M2 12h3l2-6 4 12 3-8 2 4 2-2h4"/>',
  code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  net: '<circle cx="12" cy="12" r="9"/><path d="M2 12h20M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  coffee: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  sparkle: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>',
};

export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ICONS[name] ?? ICONS.grid }}
    />
  );
}
