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

  // ---- 100 New Tool Duotone Icons ----
  wc: '<rect x="4" y="3" width="16" height="18" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  case: '<rect x="3" y="4" width="18" height="16" rx="3" fill="currentColor" fill-opacity=".12"/><path d="M6 16l3.5-8L13 16M7 13.5h5M15 11.5a2 2 0 1 1 3 1.7V16m0-2.5a2 2 0 1 0-3 1.7"/>',
  dedup: '<rect x="3" y="4" width="12" height="4" rx="1" fill="currentColor" fill-opacity=".2"/><path d="M4 6h10M4 12h10M4 18h10M17 9l3-3 3 3M20 6v12"/>',
  lorem: '<rect x="3" y="4" width="18" height="16" rx="2.5" fill="currentColor" fill-opacity=".14"/><path d="M7 8h10M7 12h10M7 16h6"/>',
  slug: '<rect x="2" y="7" width="20" height="10" rx="5" fill="currentColor" fill-opacity=".16"/><rect x="2" y="7" width="20" height="10" rx="5"/><path d="M7 12h2M11 12h2M15 12h2"/>',
  find: '<circle cx="10.5" cy="10.5" r="6" fill="currentColor" fill-opacity=".16"/><circle cx="10.5" cy="10.5" r="6"/><path d="m15.5 15.5 5 5M8 10.5h5"/>',
  clean: '<path d="M4 19h16M7 15l7-11 4 3-7 11z" fill="currentColor" fill-opacity=".16"/><path d="M4 19h16M7 15l7-11 4 3-7 11z"/>',
  morse: '<circle cx="5" cy="12" r="2" fill="currentColor"/><rect x="10" y="10" width="6" height="4" rx="2" fill="currentColor" fill-opacity=".28"/><rect x="10" y="10" width="6" height="4" rx="2"/><circle cx="20" cy="12" r="2" fill="currentColor"/>',
  fancy: '<path d="M4 19L10 5l6 14M6.5 14h7" /><path d="m18 4 .8 2.2L21 7l-2.2.8L18 10l-.8-2.2L15 7l2.2-.8z" fill="currentColor"/>',
  read: '<path d="M3 5h7a3 3 0 0 1 3 3v11a2 2 0 0 0-2-2H3z" fill="currentColor" fill-opacity=".16"/><path d="M21 5h-7a3 3 0 0 0-3 3v11a2 2 0 0 1 2-2h8z" fill="currentColor" fill-opacity=".1"/><path d="M3 5h7a3 3 0 0 1 3 3v11a2 2 0 0 0-2-2H3V5zm18 0h-7a3 3 0 0 0-3 3v11a2 2 0 0 1 2-2h8V5z"/>',
  ts: '<rect x="3" y="3" width="18" height="18" rx="3" fill="currentColor" fill-opacity=".16"/><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 10h5M9.5 10v7M14 16c.6.8 1.5 1 2.4 1 1.2 0 2-.6 2-1.5s-.7-1.3-2-1.6c-1.3-.3-2-.7-2-1.5s.8-1.4 1.9-1.4c.9 0 1.6.3 2 .9"/>',
  yaml: '<rect x="3" y="4" width="18" height="16" rx="2.5" fill="currentColor" fill-opacity=".14"/><path d="M7 8h4M9 12h8M9 16h6M6 12h.01M6 16h.01"/>',
  xml: '<rect x="3" y="4" width="18" height="16" rx="2.5" fill="currentColor" fill-opacity=".12"/><path d="M8 9l-3 3 3 3M16 9l3 3-3 3M13 8l-2 8"/>',
  html: '<rect x="3" y="4" width="18" height="16" rx="2.5" fill="currentColor" fill-opacity=".14"/><path d="M7 9l-2.5 3L7 15M17 9l2.5 3L17 15M11 15l2-6"/>',
  env: '<rect x="3" y="4" width="18" height="16" rx="2.5" fill="currentColor" fill-opacity=".16"/><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 9h4M13 9h4M7 14h3M12 14h5"/>',
  chmod: '<rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" fill-opacity=".16"/><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 12h5M8 15h8"/>',
  base: '<rect x="3" y="5" width="18" height="14" rx="2.5" fill="currentColor" fill-opacity=".14"/><path d="M6 10h2v4M11 10h2a1 1 0 0 1 0 4h-2v-4zM16 10h2v4"/>',
  ascii: '<rect x="3" y="4" width="18" height="16" rx="2.5" fill="currentColor" fill-opacity=".14"/><path d="M8 8v8M16 8v8M6 10h12M6 14h12"/>',
  http: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".14"/><circle cx="12" cy="12" r="9"/><path d="M8 12l2.5 2.5L16 9"/>',
  git: '<circle cx="6" cy="6" r="2.5" fill="currentColor" fill-opacity=".28"/><circle cx="6" cy="18" r="2.5" fill="currentColor" fill-opacity=".28"/><circle cx="18" cy="12" r="2.5" fill="currentColor" fill-opacity=".28"/><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="12" r="2.5"/><path d="M6 8.5v7M8.5 6.5c4 0 5 5.5 7 5.5"/>',
  totp: '<rect x="4" y="3" width="16" height="18" rx="3" fill="currentColor" fill-opacity=".14"/><rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="11" r="3"/><path d="M12 11l1.5-1.5M8 17h8"/>',
  aes: '<rect x="4" y="10" width="16" height="11" rx="2.5" fill="currentColor" fill-opacity=".18"/><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  hmac: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" fill="currentColor" fill-opacity=".16"/><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  cert: '<rect x="3" y="4" width="18" height="14" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="3" y="4" width="18" height="14" rx="2.5"/><circle cx="15" cy="14" r="3" fill="currentColor" fill-opacity=".28"/><path d="M7 9h6M7 13h4M14 17v4l1-1 1 1v-4"/>',
  rsa: '<circle cx="8" cy="12" r="4" fill="currentColor" fill-opacity=".2"/><circle cx="8" cy="12" r="4"/><path d="M12 12h9M17 12v3M20 12v2"/>',
  sri: '<path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" fill="currentColor" fill-opacity=".16"/><path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 11h6M9 14h4"/>',
  checksum: '<rect x="4" y="3" width="16" height="18" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 12l2.5 2.5L16 9"/>',
  redact: '<rect x="3" y="5" width="18" height="14" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="6" y="10" width="12" height="4" rx="1" fill="currentColor"/><path d="M3 5h18v14H3z"/>',
  passcheck: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" fill="currentColor" fill-opacity=".16"/><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><circle cx="12" cy="11" r="2"/><path d="M12 13v3"/>',
  csp: '<rect x="3" y="4" width="18" height="16" rx="3" fill="currentColor" fill-opacity=".14"/><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M8 14h8"/>',
  crop: '<rect x="6" y="6" width="12" height="12" fill="currentColor" fill-opacity=".16"/><path d="M6 2v14a2 2 0 0 0 2 2h14M18 22V8a2 2 0 0 0-2-2H2"/>',
  wm: '<rect x="3" y="4" width="18" height="16" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 16L17 8M8 9h.01M16 15h.01"/>',
  meme: '<rect x="3" y="4" width="18" height="16" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 8h10M7 16h10M9 12h6"/>',
  blur: '<rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" fill-opacity=".14"/><rect x="6" y="6" width="4" height="4" fill="currentColor" fill-opacity=".4"/><rect x="10" y="10" width="4" height="4" fill="currentColor" fill-opacity=".4"/><rect x="14" y="14" width="4" height="4" fill="currentColor" fill-opacity=".4"/><rect x="14" y="6" width="4" height="4" fill="currentColor" fill-opacity=".2"/><rect x="6" y="14" width="4" height="4" fill="currentColor" fill-opacity=".2"/>',
  exif: '<rect x="3" y="5" width="18" height="14" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="12" cy="12" r="3"/><path d="M4 20L20 4"/>',
  ico: '<rect x="3" y="3" width="8" height="8" rx="2" fill="currentColor" fill-opacity=".22"/><rect x="13" y="3" width="8" height="8" rx="2" fill="currentColor" fill-opacity=".14"/><rect x="3" y="13" width="8" height="8" rx="2" fill="currentColor" fill-opacity=".14"/><rect x="13" y="13" width="8" height="8" rx="2" fill="currentColor" fill-opacity=".22"/><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  shadow: '<rect x="7" y="7" width="13" height="13" rx="3" fill="currentColor" fill-opacity=".22"/><rect x="4" y="4" width="13" height="13" rx="3" fill="currentColor" fill-opacity=".12"/><rect x="4" y="4" width="13" height="13" rx="3"/>',
  radius: '<path d="M12 3c5.5 0 9 3 9 8.5S17 21 11.5 21 3 17.5 3 12 6.5 3 12 3z" fill="currentColor" fill-opacity=".2"/><path d="M12 3c5.5 0 9 3 9 8.5S17 21 11.5 21 3 17.5 3 12 6.5 3 12 3z"/>',
  sprite: '<rect x="2" y="6" width="6" height="12" rx="1.5" fill="currentColor" fill-opacity=".2"/><rect x="9" y="6" width="6" height="12" rx="1.5" fill="currentColor" fill-opacity=".14"/><rect x="16" y="6" width="6" height="12" rx="1.5" fill="currentColor" fill-opacity=".2"/><rect x="2" y="6" width="6" height="12" rx="1.5"/><rect x="9" y="6" width="6" height="12" rx="1.5"/><rect x="16" y="6" width="6" height="12" rx="1.5"/>',
  rec: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".14"/><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor"/>',
  trim: '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 17M8 15.5L20 7"/>',
  bpm: '<path d="M3 12h4l2-6 4 12 2-6h6" /><circle cx="19" cy="12" r="2" fill="currentColor"/>',
  metro: '<path d="M6 20L10 4h4l4 16z" fill="currentColor" fill-opacity=".16"/><path d="M6 20L10 4h4l4 16zM12 16l5-8"/>',
  tuner: '<path d="M12 19v-6M8 4v6a4 4 0 0 0 8 0V4" /><circle cx="12" cy="19" r="2" fill="currentColor"/>',
  pitch: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".14"/><circle cx="12" cy="12" r="9"/><path d="M9 9l6 3-6 3z" fill="currentColor"/>',
  db: '<path d="M4 17V9M8 17V6M12 17V11M16 17V4M20 17V8"/>',
  piano: '<rect x="3" y="4" width="18" height="16" rx="2" fill="currentColor" fill-opacity=".12"/><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v9M12 4v9M16 4v9M8 13v7M12 13v7M16 13v7"/>',
  vthumb: '<rect x="3" y="5" width="18" height="14" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="3" y="5" width="18" height="14" rx="2.5"/><polygon points="10,9 16,12 10,15" fill="currentColor"/>',
  gif: '<rect x="3" y="5" width="18" height="14" rx="2.5" fill="currentColor" fill-opacity=".16"/><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 10h2v4H7zM12 10v4M15 10h3M15 12h2M15 10v4"/>',
  img2pdf: '<rect x="4" y="3" width="16" height="18" rx="2.5" fill="currentColor" fill-opacity=".16"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M7 15l3-3 3 3 4-4"/>',
  pdf2img: '<rect x="4" y="3" width="16" height="18" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 9h8M8 13h8M12 16v3m-2-1 2 2 2-2"/>',
  pdfsign: '<rect x="4" y="3" width="16" height="18" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M7 15c2-3 4 2 6-1s3 2 4 0"/>',
  pdfwm: '<rect x="4" y="3" width="16" height="18" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M7 16L17 8"/>',
  pdfmeta: '<rect x="4" y="3" width="16" height="18" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h5M15 15l3 3m0-3-3 3"/>',
  invoice: '<path d="M5 3h14v18l-2.5-1.5L14 21l-2-1.5L10 21l-2.5-1.5L5 21z" fill="currentColor" fill-opacity=".14"/><path d="M5 3h14v18l-2.5-1.5L14 21l-2-1.5L10 21l-2.5-1.5L5 21zM8 8h8M8 12h8M8 16h4"/>',
  cv: '<rect x="4" y="3" width="16" height="18" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><circle cx="10" cy="8.5" r="2"/><path d="M8 14h8M8 17h6"/>',
  mdtable: '<rect x="3" y="4" width="18" height="16" rx="2" fill="currentColor" fill-opacity=".14"/><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 4v16M15 4v16"/>',
  diffcsv: '<rect x="3" y="4" width="8" height="16" rx="1.5" fill="currentColor" fill-opacity=".14"/><rect x="13" y="4" width="8" height="16" rx="1.5" fill="currentColor" fill-opacity=".22"/><rect x="3" y="4" width="8" height="16" rx="1.5"/><rect x="13" y="4" width="8" height="16" rx="1.5"/>',
  zip: '<rect x="4" y="3" width="16" height="18" rx="2.5" fill="currentColor" fill-opacity=".16"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M12 3v12M10 6h2M12 9h2M10 12h2"/><rect x="10" y="15" width="4" height="3" rx="1"/>',
  sci: '<rect x="4" y="3" width="16" height="18" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><rect x="7" y="6" width="10" height="4" rx="1"/><path d="M8 14h2M14 14h2M8 17h2M14 17h2"/>',
  matrix: '<path d="M7 4H4v16h3M17 4h3v16h-3"/><circle cx="9.5" cy="9" r="1.2" fill="currentColor"/><circle cx="14.5" cy="9" r="1.2" fill="currentColor"/><circle cx="9.5" cy="15" r="1.2" fill="currentColor"/><circle cx="14.5" cy="15" r="1.2" fill="currentColor"/>',
  stats: '<rect x="4" y="12" width="4" height="8" rx="1" fill="currentColor" fill-opacity=".22"/><rect x="10" y="8" width="4" height="12" rx="1" fill="currentColor" fill-opacity=".28"/><rect x="16" y="4" width="4" height="16" rx="1" fill="currentColor" fill-opacity=".22"/><path d="M3 20h18"/>',
  pct: '<circle cx="7" cy="7" r="2.5" fill="currentColor" fill-opacity=".22"/><circle cx="17" cy="17" r="2.5" fill="currentColor" fill-opacity=".22"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/><path d="M19 5L5 19"/>',
  graph: '<rect x="3" y="3" width="18" height="18" rx="2.5" fill="currentColor" fill-opacity=".12"/><path d="M3 12h18M12 3v18M4 16c3-8 6-8 8 0s5 8 8-8"/>',
  ohm: '<circle cx="12" cy="11" r="6" fill="currentColor" fill-opacity=".16"/><path d="M5 19h4v-2a6 6 0 1 1 6 0v2h4"/>',
  raid: '<rect x="3" y="4" width="18" height="5" rx="1.5" fill="currentColor" fill-opacity=".2"/><rect x="3" y="10" width="18" height="5" rx="1.5" fill="currentColor" fill-opacity=".14"/><rect x="3" y="16" width="18" height="5" rx="1.5" fill="currentColor" fill-opacity=".2"/><path d="M7 6.5h.01M7 12.5h.01M7 18.5h.01"/>',
  bitrate: '<rect x="3" y="5" width="18" height="14" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 15l3-4 3 2 4-5"/>',
  prime: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".14"/><circle cx="12" cy="12" r="9"/><path d="M9 9h6l-4 7"/>',
  roman: '<rect x="3" y="5" width="18" height="14" rx="2.5" fill="currentColor" fill-opacity=".14"/><path d="M6 8h4M8 8v8M6 16h4M13 8l2.5 8L18 8"/>',
  compound: '<path d="M3 20h18M5 16l5-5 4 3 6-8"/><path d="M16 6h4v4"/>',
  loan: '<path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" fill="currentColor" fill-opacity=".16"/><path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM9 21v-7h6v7"/>',
  margin: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".14"/><circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.5c0-1.2-1.3-2-3-2s-3 .8-3 2 1 1.7 3 2 3 .8 3 2-1.3 2-3 2-3-.8-3-2"/>',
  rate: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".14"/><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  split: '<circle cx="8" cy="8" r="3" fill="currentColor" fill-opacity=".2"/><circle cx="16" cy="8" r="3" fill="currentColor" fill-opacity=".2"/><path d="M4 19c0-2.5 2-4 4-4s4 1.5 4 4M12 19c0-2.5 2-4 4-4s4 1.5 4 4"/>',
  roi: '<rect x="3" y="3" width="18" height="18" rx="3" fill="currentColor" fill-opacity=".14"/><path d="M7 15l3-3 3 2 4-5M14 9h3v3"/>',
  salary: '<rect x="2" y="6" width="20" height="12" rx="2.5" fill="currentColor" fill-opacity=".16"/><rect x="2" y="6" width="20" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.5"/>',
  vat: '<rect x="4" y="3" width="16" height="18" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 9h8M8 13h5M8 17h8"/>',
  discount: '<path d="M4 10V4h6l10 10-6 6z" fill="currentColor" fill-opacity=".18"/><path d="M4 10V4h6l10 10-6 6z"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/>',
  sub: '<rect x="3" y="5" width="18" height="14" rx="2.5" fill="currentColor" fill-opacity=".16"/><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
  meta: '<rect x="3" y="4" width="18" height="16" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 9h6M7 13h10M7 16h8"/>',
  robots: '<rect x="5" y="7" width="14" height="12" rx="3" fill="currentColor" fill-opacity=".18"/><rect x="5" y="7" width="14" height="12" rx="3"/><path d="M12 3v4M9 12h.01M15 12h.01M9 16h6"/>',
  utm: '<path d="M10 14l4-4M8 16l-2 2a3 3 0 0 1-4-4l2-2M16 8l2-2a3 3 0 0 1 4 4l-2 2"/>',
  ua: '<rect x="3" y="4" width="18" height="13" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="3" y="4" width="18" height="13" rx="2.5"/><path d="M8 21h8M12 17v4"/>',
  mime: '<path d="M6 3h8l4 4v14H6z" fill="currentColor" fill-opacity=".14"/><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4"/>',
  port: '<rect x="3" y="6" width="18" height="12" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M7 12h2M11 12h2M15 12h2"/>',
  mac: '<rect x="3" y="6" width="18" height="12" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M6 12h12M9 9v6M15 9v6"/>',
  dns: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".14"/><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/>',
  ipv6: '<rect x="2" y="7" width="20" height="10" rx="2.5" fill="currentColor" fill-opacity=".16"/><rect x="2" y="7" width="20" height="10" rx="2.5"/><path d="M6 12h2M11 12h2M16 12h2"/>',
  curl2code: '<rect x="3" y="4" width="18" height="16" rx="2.5" fill="currentColor" fill-opacity=".14"/><path d="M7 9l3 3-3 3M13 15h4"/>',
  pomo: '<circle cx="12" cy="13" r="8" fill="currentColor" fill-opacity=".18"/><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 3h6"/>',
  timer: '<circle cx="12" cy="13" r="8" fill="currentColor" fill-opacity=".14"/><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 1M10 2h4M18 6l1.5 1.5"/>',
  todo: '<rect x="3" y="4" width="5" height="16" rx="1.5" fill="currentColor" fill-opacity=".18"/><rect x="9.5" y="4" width="5" height="12" rx="1.5" fill="currentColor" fill-opacity=".14"/><rect x="16" y="4" width="5" height="9" rx="1.5" fill="currentColor" fill-opacity=".22"/>',
  note: '<rect x="4" y="3" width="16" height="18" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  habit: '<rect x="3" y="4" width="18" height="16" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 12l2.5 2.5L15 9"/>',
  wheel: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".16"/><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" fill-opacity=".16"/><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/>',
  type: '<rect x="2" y="6" width="20" height="12" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="2" y="6" width="20" height="12" rx="2.5"/><path d="M6 10h2M10 10h2M14 10h2M18 10h.01M7 14h10"/>',
  bmi: '<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z" fill="currentColor" fill-opacity=".2"/><path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/>',
  age: '<rect x="3" y="5" width="18" height="16" rx="2.5" fill="currentColor" fill-opacity=".14"/><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',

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
