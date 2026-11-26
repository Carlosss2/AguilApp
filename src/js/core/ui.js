/** Componentes de interfaz compartidos: encabezados, tarjetas, tablas, modales y avisos. */

import { h, qs } from './dom.js';
import { icon } from '../components/icons.js';

/* ---------- Avisos ---------- */

export function toast(message, type = 'info', duration = 3800) {
  let root = qs('#toast-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'toast-root';
    root.className = 'toast-root';
    (qs('#ui-layer') ?? document.body).appendChild(root);
  }
  const item = document.createElement('div');
  item.className = `toast toast--${type}`;
  item.setAttribute('role', 'status');
  item.innerHTML = `${icon(type === 'error' ? 'x' : 'check', 'toast__icon')}<span>${h(message)}</span>`;
  root.appendChild(item);
  setTimeout(() => {
    item.classList.add('toast--leaving');
    setTimeout(() => item.remove(), 220);
  }, duration);
}

/* ---------- Bloques de página ---------- */

export function pageHeader({ title, subtitle = '', actions = '' }) {
  return `<header class="page-head">
    <div class="page-head__text">
      <h1 class="page-head__title">${h(title)}</h1>
      ${subtitle ? `<p class="page-head__subtitle">${h(subtitle)}</p>` : ''}
    </div>
    ${actions ? `<div class="page-head__actions">${actions}</div>` : ''}
  </header>`;
}

export function panel({ title = '', body = '', actions = '', className = '' }) {
  return `<section class="panel ${className}">
    ${title || actions ? `<header class="panel__head"><h2 class="panel__title">${h(title)}</h2><div class="panel__actions">${actions}</div></header>` : ''}
    <div class="panel__body">${body}</div>
  </section>`;
}

export function statCard({ label, value, iconName = 'chart', tone = 'primary', note = '' }) {
  return `<article class="stat-card stat-card--${tone}">
    <div class="stat-card__icon">${icon(iconName)}</div>
    <div>
      <p class="stat-card__value">${h(value)}</p>
      <p class="stat-card__label">${h(label)}</p>
      ${note ? `<p class="stat-card__note">${h(note)}</p>` : ''}
    </div>
  </article>`;
}

export function badge(text, tone = 'neutral') {
  return `<span class="badge badge--${tone}">${h(text)}</span>`;
}

export function emptyState({ title = 'Sin resultados', message = '', action = '', iconName = 'search' }) {
  return `<div class="empty">
    <div class="empty__icon">${icon(iconName)}</div>
    <p class="empty__title">${h(title)}</p>
    ${message ? `<p class="empty__text">${h(message)}</p>` : ''}
    ${action}
  </div>`;
}

export function toolbar({ searchPlaceholder = 'Buscar...', filters = '', actions = '' } = {}) {
  return `<div class="toolbar">
    <div class="toolbar__left">
      <label class="toolbar__search">${icon('search', 'toolbar__search-icon')}
        <input type="search" class="field__input" data-filter-search placeholder="${h(searchPlaceholder)}" aria-label="${h(searchPlaceholder)}">
      </label>
      ${filters}
    </div>
    ${actions ? `<div class="toolbar__actions">${actions}</div>` : ''}
  </div>`;
}

export function button(label, { action = '', iconName = '', variant = '', type = 'button', className = '' } = {}) {
  const dataAction = action ? `data-action="${action}"` : '';
  return `<button class="btn ${variant ? `btn--${variant}` : ''} ${className}" type="${type}" ${dataAction}>
    ${iconName ? icon(iconName, 'btn__icon') : ''}<span>${h(label)}</span>
  </button>`;
}

/* ---------- Formularios ---------- */

export function fieldHTML(config) {
  const {
    name, label, type = 'text', value = '', required = false, placeholder = '',
    options = null, full = false, rows = 3, min, max, step, minlength, maxlength, help = '',
    disabled = false, checkboxOptions = [],
  } = config;
  const id = `f-${name}`;
  const attrs = `${required ? 'required' : ''} ${disabled ? 'disabled' : ''}`;
  const numeric = [
    min !== undefined ? `min="${h(min)}"` : '',
    max !== undefined ? `max="${h(max)}"` : '',
    step !== undefined ? `step="${h(step)}"` : '',
    minlength !== undefined ? `minlength="${h(minlength)}"` : '',
    maxlength !== undefined ? `maxlength="${h(maxlength)}"` : '',
  ].join(' ');

  let control;
  if (type === 'checkboxes') {
    const selected = (Array.isArray(value) ? value : []).map(String);
    control = `<div class="checkbox-group">${
      checkboxOptions.length
        ? checkboxOptions
            .map(
              (option) => `<label class="checkbox"><input type="checkbox" name="${name}" value="${h(option.value)}" ${selected.includes(String(option.value)) ? 'checked' : ''} ${disabled ? 'disabled' : ''}><span>${h(option.label)}</span></label>`,
            )
            .join('')
        : '<span class="field__help">No hay opciones disponibles.</span>'
    }</div>`;
  } else if (options) {
    control = `<select class="field__input" id="${id}" name="${name}" ${attrs}>${options
      .map((option) => {
        const optionValue = typeof option === 'string' ? option : option.value;
        const optionLabel = typeof option === 'string' ? option : option.label;
        return `<option value="${h(optionValue)}" ${String(optionValue) === String(value) ? 'selected' : ''}>${h(optionLabel)}</option>`;
      })
      .join('')}</select>`;
  } else if (type === 'textarea') {
    control = `<textarea class="field__input" id="${id}" name="${name}" rows="${rows}" placeholder="${h(placeholder)}" ${attrs}>${h(value)}</textarea>`;
  } else {
    control = `<input class="field__input" id="${id}" name="${name}" type="${type}" value="${h(value)}" placeholder="${h(placeholder)}" ${numeric} ${attrs}>`;
  }

  return `<div class="field ${full ? 'field--full' : ''}">
    <label class="field__label" for="${id}">${h(label)}${required ? ' <span aria-hidden="true">*</span>' : ''}</label>
    ${control}
    ${help ? `<p class="field__help">${h(help)}</p>` : ''}
  </div>`;
}

export function fieldsHTML(fields) {
  return `<div class="form-grid">${fields.map(fieldHTML).join('')}</div>`;
}

/**
 * Abre un modal con formulario. onSubmit(recibe FormData, close) debe lanzar
 * un Error para mantener abierto el modal y mostrar el mensaje.
 */
export function openFormModal({
  title, fields, values = {}, submitLabel = 'Guardar', onSubmit, note = '', formId = 'modal-form',
}) {
  const resolved = fields.map((field) => ({ ...field, value: values[field.name] ?? field.value ?? '' }));
  const overlay = document.createElement('div');
  overlay.className = 'modal-backdrop';
  overlay.innerHTML = `<section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <header class="modal__head">
      <h2 class="modal__title" id="modal-title">${h(title)}</h2>
      <button class="icon-btn" type="button" data-modal-close aria-label="Cerrar">${icon('x')}</button>
    </header>
    <form class="modal__body" id="${formId}" novalidate>
      ${note ? `<div class="alert alert--info">${h(note)}</div>` : ''}
      ${fieldsHTML(resolved)}
    </form>
    <footer class="modal__foot">
      <button class="btn btn--ghost" type="button" data-modal-close>Cancelar</button>
      <button class="btn btn--primary" type="submit" form="${formId}" data-modal-submit>${h(submitLabel)}</button>
    </footer>
  </section>`;

  const form = qs('form', overlay);
  const submitButton = qs('[data-modal-submit]', overlay);
  const close = () => {
    document.removeEventListener('keydown', onKeydown);
    overlay.remove();
  };
  const onKeydown = (event) => {
    if (event.key === 'Escape') close();
  };

  overlay.addEventListener('mousedown', (event) => {
    if (event.target === overlay) close();
  });
  overlay.querySelectorAll('[data-modal-close]').forEach((button) =>
    button.addEventListener('click', close),
  );
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    submitButton.disabled = true;
    try {
      const data = {};
      new FormData(form).forEach((value, key) => {
        if (data[key] === undefined) data[key] = value;
        else if (Array.isArray(data[key])) data[key].push(value);
        else data[key] = [data[key], value];
      });
      const result = await onSubmit(data, close);
      if (result !== false) close();
    } catch (error) {
      toast(error.message || 'No se pudo guardar.', 'error');
    } finally {
      submitButton.disabled = false;
    }
  });

  (qs('#ui-layer') ?? document.body).appendChild(overlay);
  document.addEventListener('keydown', onKeydown);
  requestAnimationFrame(() => qs('input, select, textarea', form)?.focus());
  return close;
}

/** Modal de solo lectura para listas o detalles. */
export function openInfoModal({ title, bodyHtml = '', closeLabel = 'Cerrar' }) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-backdrop';
  overlay.innerHTML = `<section class="modal" role="dialog" aria-modal="true" aria-labelledby="info-modal-title">
    <header class="modal__head">
      <h2 class="modal__title" id="info-modal-title">${h(title)}</h2>
      <button class="icon-btn" type="button" data-info-close aria-label="Cerrar">${icon('x')}</button>
    </header>
    <div class="modal__body">${bodyHtml}</div>
    <footer class="modal__foot"><button class="btn btn--ghost" type="button" data-info-close>${h(closeLabel)}</button></footer>
  </section>`;
  const close = () => overlay.remove();
  overlay.querySelectorAll('[data-info-close]').forEach((button) => button.addEventListener('click', close));
  overlay.addEventListener('mousedown', (event) => {
    if (event.target === overlay) close();
  });
  (qs('#ui-layer') ?? document.body).appendChild(overlay);
  return close;
}

export function confirmDialog({
  title = 'Confirmar acción', message = '¿Deseas continuar?', confirmLabel = 'Confirmar', danger = true,
}) {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-backdrop';
    overlay.innerHTML = `<section class="modal modal--sm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
      <header class="modal__head"><h2 class="modal__title" id="confirm-title">${h(title)}</h2></header>
      <div class="modal__body"><p class="confirm-message">${h(message)}</p></div>
      <footer class="modal__foot">
        <button class="btn btn--ghost" type="button" data-confirm="false">Cancelar</button>
        <button class="btn ${danger ? 'btn--danger' : 'btn--primary'}" type="button" data-confirm="true">${h(confirmLabel)}</button>
      </footer>
    </section>`;
    const finish = (value) => {
      overlay.remove();
      resolve(value);
    };
    overlay.querySelectorAll('[data-confirm]').forEach((button) =>
      button.addEventListener('click', () => finish(button.dataset.confirm === 'true')),
    );
    overlay.addEventListener('mousedown', (event) => {
      if (event.target === overlay) finish(false);
    });
    (qs('#ui-layer') ?? document.body).appendChild(overlay);
  });
}
