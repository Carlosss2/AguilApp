/** Sesión y control de acceso. La sesión también se guarda en localStorage. */

import { KEYS, ROLE_LABELS } from './constants.js';
import { read, remove, write } from './storage.js';
import { findUserByIdentifier, get, patch } from './db.js';
import { fullName } from './utils.js';

export function login(identifier, password) {
  const user = findUserByIdentifier(identifier);
  if (!user || !password || user.password !== password || user.active === false) {
    throw new Error('Usuario o contraseña incorrectos.');
  }
  write(KEYS.SESSION, { userId: user.id, loginAt: new Date().toISOString() });
  return user;
}

export function logout() {
  remove(KEYS.SESSION);
}

export function currentUser() {
  const session = read(KEYS.SESSION, null);
  if (!session?.userId) return null;
  return get(KEYS.USERS, session.userId);
}

export function displayName(user) {
  return fullName(user) || user?.username || 'Usuario';
}

export function roleLabel(user) {
  return ROLE_LABELS[user?.role] ?? 'Usuario';
}

/** Cambia la contraseña del usuario en sesión previa validación. */
export function changePassword(user, current, next) {
  if (current !== user.password) throw new Error('La contraseña actual es incorrecta.');
  if (!next || next.length < 6) throw new Error('La nueva contraseña debe tener al menos 6 caracteres.');
  patch(KEYS.USERS, user.id, { password: next });
}
