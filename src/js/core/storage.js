/** Capa única de acceso a localStorage. Toda la "base de datos" vive aquí. */

import { KEYS, STORAGE_PREFIX } from './constants.js';

export function read(key, fallback = null) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    console.error(`[AguilApp] No se pudo leer "${key}"`, error);
    return fallback;
  }
}

export function write(key, value) {
  localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
  return value;
}

export function remove(key) {
  localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
}

export function clearAll() {
  Object.values(KEYS).forEach(remove);
}

export function exportSnapshot() {
  const snapshot = {};
  Object.values(KEYS)
    .filter((key) => key !== KEYS.SEEDED)
    .forEach((key) => {
      const value = read(key, undefined);
      if (value !== undefined) snapshot[key] = value;
    });
  return JSON.stringify({ app: 'AguilApp', exportedAt: new Date().toISOString(), data: snapshot }, null, 2);
}
