/** Utilidades puras: fechas, texto y descargas. */

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const HTML_ENTITIES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escapa texto antes de insertarlo en una plantilla HTML. */
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);
}

export function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function initials(firstName = '', lastName = '') {
  const parts = `${firstName} ${lastName}`.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return `${parts[0][0]}${parts[1]?.[0] ?? ''}`.toUpperCase();
}

export function fullName(user) {
  return user ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() : '';
}

export function pad(value) {
  return String(value).padStart(2, '0');
}

/** Convierte Date a YYYY-MM-DD usando la hora local (evita desfases UTC). */
export function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromISODate(iso) {
  const [year, month, day] = String(iso ?? '').split('-').map(Number);
  if (!year || !month || !day) return new Date();
  return new Date(year, month - 1, day);
}

export function todayISO() {
  return toISODate(new Date());
}

export function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

export function formatDate(iso, options = { day: '2-digit', month: 'short', year: 'numeric' }) {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('es-MX', options).format(fromISODate(iso));
  } catch {
    return iso;
  }
}

export function formatDateLong(iso) {
  return formatDate(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatTime(time) {
  return time || '—';
}

export function monthLabel(year, month) {
  const label = new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' }).format(
    new Date(year, month, 1),
  );
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

/** Lunes = 0 ... Domingo = 6 */
export function weekdayIndex(iso) {
  return (fromISODate(iso).getDay() + 6) % 7;
}

export function clamp(value, min, max) {
  return Math.min(Math.max(Number(value) || 0, min), max);
}

export function downloadBlob(filename, content, type = 'application/octet-stream') {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Genera un patrón decorativo tipo QR determinista a partir de una cadena. */
export function qrCells(seed = '') {
  let value = 0;
  for (const char of seed) value = (value * 31 + char.charCodeAt(0)) % 2147483647;
  const cells = [];
  const finder = (x, y) =>
    (x < 7 && y < 7) || (x > 17 && y < 7) || (x < 7 && y > 17);
  for (let y = 0; y < 25; y += 1) {
    for (let x = 0; x < 25; x += 1) {
      if (finder(x, y)) continue;
      value = (value * 1103515245 + 12345) % 2147483647;
      if (value % 3 === 0) cells.push([x, y]);
    }
  }
  return cells;
}
