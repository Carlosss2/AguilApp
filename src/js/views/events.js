/** Calendario mensual con eventos persistentes y filtro por audiencia. */

import { EVENT_AUDIENCES, EVENT_TYPES, ROLES } from '../core/constants.js';
import * as db from '../core/db.js';
import { h, qs, delegate } from '../core/dom.js';
import {
  badge, button, confirmDialog, emptyState, openFormModal, pageHeader, toast,
} from '../core/ui.js';
import { daysInMonth, formatDateLong, monthLabel, pad, todayISO } from '../core/utils.js';
import { icon } from '../components/icons.js';

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const TONES = { Examen: 'danger', Entrega: 'warning', Reunión: 'info', Actividad: 'success', Aviso: 'neutral' };

function canManage(role) {
  return role === ROLES.ADMIN || role === ROLES.TEACHER;
}

function visibleEvents(role) {
  return db.listEvents().filter((event) => {
    if (event.audience === 'Todos') return true;
    if (role === ROLES.ADMIN) return true;
    if (event.audience === 'Estudiantes') return role === ROLES.STUDENT;
    if (event.audience === 'Profesores') return role === ROLES.TEACHER;
    return true;
  });
}

function calendarHTML(events, year, month, selectedDate, manageable) {
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const total = daysInMonth(year, month);
  const cells = [];

  for (let i = 0; i < firstWeekday; i += 1) {
    cells.push('<div class="calendar__day calendar__day--empty" aria-hidden="true"></div>');
  }
  for (let day = 1; day <= total; day += 1) {
    const iso = `${year}-${pad(month + 1)}-${pad(day)}`;
    const dayEvents = events.filter((event) => event.date === iso);
    const classes = [
      'calendar__day',
      iso === todayISO() ? 'calendar__day--today' : '',
      iso === selectedDate ? 'calendar__day--selected' : '',
    ].join(' ');
    cells.push(`<button type="button" class="${classes}" data-date="${iso}" aria-label="${formatDateLong(iso)}">
      <span class="calendar__day-number">${day}</span>
      <span class="calendar__day-events">${dayEvents.slice(0, 3).map((event) =>
        `<span class="calendar__event calendar__event--${TONES[event.type] ?? 'neutral'}" title="${h(event.title)}">${h(event.title)}</span>`,
      ).join('')}${dayEvents.length > 3 ? `<span class="calendar__more">+${dayEvents.length - 3} más</span>` : ''}</span>
    </button>`);
  }

  return `<div class="calendar">
    <header class="calendar__nav">
      <button class="icon-btn" type="button" data-month="-1" aria-label="Mes anterior">${icon('arrowLeft')}</button>
      <h3>${monthLabel(year, month)}</h3>
      <button class="icon-btn" type="button" data-month="1" aria-label="Mes siguiente">${icon('arrowRight')}</button>
    </header>
    <div class="calendar__grid">
      ${WEEKDAYS.map((label) => `<div class="calendar__weekday">${label}</div>`).join('')}
      ${cells.join('')}
    </div>
  </div>
  <div class="calendar-detail">
    <h3 class="calendar-detail__title">Eventos del ${formatDateLong(selectedDate)}</h3>
    ${events.filter((event) => event.date === selectedDate).length
      ? `<ul class="event-list">${events.filter((event) => event.date === selectedDate).map((event) => `
          <li class="event-list__item">
            <div class="event-list__info">
              <strong>${h(event.title)}</strong>
              <span class="event-list__meta">${h(event.time || 'Sin hora')} · ${badge(event.type, TONES[event.type] ?? 'neutral')} · ${h(event.audience)}</span>
              ${event.description ? `<p>${h(event.description)}</p>` : ''}
            </div>
            ${manageable ? `<div class="table-actions">
              <button class="icon-btn" type="button" data-edit="${h(event.id)}" aria-label="Editar">${icon('edit')}</button>
              <button class="icon-btn icon-btn--danger" type="button" data-delete="${h(event.id)}" aria-label="Eliminar">${icon('trash')}</button>
            </div>` : ''}
          </li>`).join('')}</ul>`
      : emptyState({ title: 'Sin eventos', message: 'No hay eventos para este día.', iconName: 'calendar' })}
  </div>`;
}

const eventsView = {
  render(ctx) {
    const manageable = canManage(ctx.user.role);
    return `${pageHeader({
      title: 'Calendario',
      subtitle: 'Exámenes, entregas y actividades programadas.',
      actions: manageable ? button('Agregar evento', { action: 'create', iconName: 'plus', variant: 'primary' }) : '',
    })}
    <div id="calendar-root"></div>`;
  },

  mount(root, ctx) {
    const container = qs('#calendar-root', root);
    const manageable = canManage(ctx.user.role);
    const now = new Date();
    let year = now.getFullYear();
    let month = now.getMonth();
    let selectedDate = todayISO();

    const paint = () => {
      container.innerHTML = calendarHTML(visibleEvents(ctx.user.role), year, month, selectedDate, manageable);
    };

    const openForm = (event = null) => {
      const editing = Boolean(event);
      openFormModal({
        title: editing ? 'Editar evento' : 'Agregar evento',
        submitLabel: editing ? 'Guardar cambios' : 'Agregar evento',
        values: event ?? { date: selectedDate, time: '10:00' },
        fields: [
          { name: 'title', label: 'Título', required: true, full: true },
          { name: 'date', label: 'Fecha', type: 'date', required: true },
          { name: 'time', label: 'Hora', type: 'time' },
          {
            name: 'type', label: 'Tipo',
            options: EVENT_TYPES.map((type) => ({ value: type, label: type })), value: 'Aviso',
          },
          {
            name: 'audience', label: 'Audiencia',
            options: EVENT_AUDIENCES.map((item) => ({ value: item.value, label: item.label })), value: 'Todos',
          },
          { name: 'description', label: 'Descripción', type: 'textarea', full: true },
        ],
        onSubmit: (data) => {
          const payload = { ...data, createdBy: ctx.user.id };
          if (editing) db.patch('events', event.id, payload);
          else db.createEvent(payload);
          toast(editing ? 'Evento actualizado.' : 'Evento agregado al calendario.', 'success');
          selectedDate = data.date;
          paint();
        },
      });
    };

    delegate(container, 'click', '[data-month]', (event, button) => {
      const next = new Date(year, month + Number(button.dataset.month), 1);
      year = next.getFullYear();
      month = next.getMonth();
      paint();
    });
    delegate(container, 'click', '[data-date]', (event, button) => {
      selectedDate = button.dataset.date;
      paint();
    });
    delegate(root, 'click', '[data-action="create"]', () => openForm());
    delegate(container, 'click', '[data-edit]', (event, button) => openForm(db.get('events', button.dataset.edit)));
    delegate(container, 'click', '[data-delete]', async (event, button) => {
      const item = db.get('events', button.dataset.delete);
      if (!item) return;
      const confirmed = await confirmDialog({
        title: 'Eliminar evento', message: `¿Eliminar "${item.title}"?`, confirmLabel: 'Eliminar',
      });
      if (!confirmed) return;
      db.remove('events', item.id);
      toast('Evento eliminado.', 'success');
      paint();
    });

    paint();
  },
};

export default eventsView;
