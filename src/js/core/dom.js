/** Helpers mínimos de DOM para evitar repetir consultas y escape. */

import { escapeHtml } from './utils.js';

export const qs = (selector, root = document) => root.querySelector(selector);
export const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/** Atajo de escape para plantillas: h(valor) */
export const h = escapeHtml;

/** Delegación de eventos: funciona también con nodos creados después. */
export function delegate(root, eventName, selector, handler) {
  if (!root) return () => {};
  const listener = (event) => {
    const target = event.target.closest(selector);
    if (target && root.contains(target)) handler(event, target);
  };
  root.addEventListener(eventName, listener);
  return () => root.removeEventListener(eventName, listener);
}
