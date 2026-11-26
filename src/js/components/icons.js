/** Iconos SVG reutilizables. Un mismo conjunto para menú, botones y tarjetas. */

const PATHS = {
  home: '<path d="M3 9.75 12 3l9 6.75V20a1.5 1.5 0 0 1-1.5 1.5h-4.5v-6h-6v6H4.5A1.5 1.5 0 0 1 3 20V9.75Z"/>',
  user: '<circle cx="12" cy="7.5" r="3"/><path d="M4.5 19.5a7.5 7.5 0 0 1 15 0"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M2.5 19a6.5 6.5 0 0 1 13 0"/><path d="M16 5.5a3 3 0 0 1 0 5.5M17.5 14a6 6 0 0 1 4 5"/>',
  book: '<path d="M4.5 6h15M4.5 12h15M4.5 18h9"/>',
  calendar: '<rect x="3" y="4.5" width="18" height="15" rx="1.5"/><path d="M3 9h18M7.5 6V3M16.5 6V3"/>',
  clipboard: '<path d="M9 3.75h6"/><path d="M9 9h6"/><path d="M9 14.25h4.5"/><path d="M4.5 3.75h15v16.5h-15z"/>',
  chart: '<path d="M12 3v18M3 12h18"/><path d="M7.5 12a4.5 4.5 0 0 1 9 0"/>',
  card: '<rect x="4.5" y="3.75" width="15" height="16.5" rx="1.5"/><path d="M8.25 7.5h7.5M8.25 12h7.5M8.25 16.5h4.5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1-2.1 2.1-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5v.2h-3v-.2a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1L4.8 17l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3.5v-3h.2a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8L4.8 7l2.1-2.1.1.1a1.6 1.6 0 0 0 1.8.3 1.6 1.6 0 0 0 1-1.5V3.5h3v.2a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1L19.2 7l-.1.1a1.6 1.6 0 0 0-.3 1.8 1.6 1.6 0 0 0 1.5 1h.2v3h-.2a1.6 1.6 0 0 0-1.5 1Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4l10-10-4-4L4 16v4Z"/><path d="M13.5 6.5 17.5 10.5"/>',
  trash: '<path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  logout: '<path d="M15 4.5h-6A1.5 1.5 0 0 0 7.5 6v2.25"/><path d="M7.5 15.75V18A1.5 1.5 0 0 0 9 19.5h6"/><path d="M10.5 12h9"/><path d="M16.5 9l3 3-3 3"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  eye: '<path d="M2.25 12S5.25 5.25 12 5.25 21.75 12 21.75 12 18.75 18.75 12 18.75 2.25 12 2.25 12Z"/><circle cx="12" cy="12" r="3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  print: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  bell: '<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  school: '<path d="m12 3 9 5-9 5-9-5 9-5ZM6 11v5c0 2 2.7 3.5 6 3.5s6-1.5 6-3.5v-5"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 9 5-5 5 5M12 4v12"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="m8.5 13.5-1 7 4.5-2.5 4.5 2.5-1-7"/>',
};

export function icon(name, className = 'icon', extra = '') {
  return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true" ${extra}>${
    PATHS[name] ?? PATHS.check
  }</svg>`;
}

export { PATHS as ICON_PATHS };
