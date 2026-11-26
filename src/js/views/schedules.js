/** Horarios: carga individual o masiva (admin) y consulta semanal (alumnos/profesores). */

import { DAYS, ROLES } from '../core/constants.js';
import * as db from '../core/db.js';
import { h, qs, delegate } from '../core/dom.js';
import {
  badge, button, confirmDialog, emptyState, openFormModal, pageHeader, toast, toolbar,
} from '../core/ui.js';
import { normalizeText } from '../core/utils.js';
import { icon } from '../components/icons.js';

const dayOptions = [{ value: '', label: 'Selecciona...' }, ...DAYS.map((day) => day.value)];

function studentOptions() {
  return [
    { value: '', label: 'Selecciona un alumno...' },
    ...db.listStudents().map((student) => ({
      value: student.id,
      label: `${student.user?.firstName ?? ''} ${student.user?.lastName ?? ''} · ${student.matricula}`,
    })),
  ];
}

function subjectOptions() {
  return [
    { value: '', label: 'Selecciona una materia...' },
    ...db.listSubjects().map((subject) => ({ value: subject.id, label: `${subject.code} · ${subject.name}` })),
  ];
}

function scheduleFields(selectedStudentId = '') {
  return [
    { name: 'studentId', label: 'Estudiante', options: studentOptions(), value: selectedStudentId, required: true, full: true },
    { name: 'subjectId', label: 'Materia', options: subjectOptions(), required: true },
    { name: 'day', label: 'Día', options: dayOptions, required: true },
    { name: 'start', label: 'Hora de inicio', type: 'time', value: '08:00', required: true },
    { name: 'end', label: 'Hora de fin', type: 'time', value: '10:00', required: true },
    { name: 'classroom', label: 'Aula', placeholder: 'Ej. A-203', full: true },
  ];
}

function bulkFields() {
  const groups = [...new Set(db.listStudents().map((item) => item.grupo).filter(Boolean))].sort();
  return [
    { name: 'grupo', label: 'Grupo', options: [{ value: '', label: 'Selecciona un grupo...' }, ...groups], required: true },
    { name: 'subjectId', label: 'Materia', options: subjectOptions(), required: true },
    { name: 'day', label: 'Día', options: dayOptions, required: true },
    { name: 'start', label: 'Hora de inicio', type: 'time', value: '08:00', required: true },
    { name: 'end', label: 'Hora de fin', type: 'time', value: '10:00', required: true },
    { name: 'classroom', label: 'Aula', placeholder: 'Ej. A-203', full: true },
    {
      name: 'enroll', label: 'Opción', type: 'checkboxes', full: true,
      checkboxOptions: [{ value: 'yes', label: 'Inscribir la materia a los alumnos del grupo' }],
    },
  ];
}

function validateTimes(data) {
  if (data.start >= data.end) throw new Error('La hora de fin debe ser mayor a la de inicio.');
}

function weeklyHTML(schedules, { showStudent = false, title = 'Mi horario semanal' } = {}) {
  const columns = DAYS.map((day) => {
    const items = schedules
      .filter((item) => item.day === day.value)
      .sort((a, b) => a.start.localeCompare(b.start));
    return `<div class="week-day">
      <h3 class="week-day__title">${day.label}</h3>
      ${items.length
        ? items.map((item) => `<article class="schedule-item" style="--subject-color:${h(item.subject?.color || '#c4577b')}">
            <p class="schedule-item__time">${h(item.start)} – ${h(item.end)}</p>
            <p class="schedule-item__subject">${h(item.subject?.name ?? 'Materia')}</p>
            <p class="schedule-item__meta">${h(item.classroom || 'Sin aula')}</p>
            ${showStudent ? `<p class="schedule-item__meta">${h(`${item.student?.user?.firstName ?? ''} ${item.student?.user?.lastName ?? ''}`.trim())}</p>` : ''}
          </article>`).join('')
        : '<p class="week-day__empty">Sin clases</p>'}
    </div>`;
  }).join('');

  return `${pageHeader({ title, subtitle: 'Horario de clases ordenado por día.' })}
    <section class="panel"><div class="panel__body">
      <div class="table-wrap"><div class="week-grid">${columns}</div></div>
    </div></section>`;
}

const schedulesView = {
  render(ctx) {
    const requestedStudent = ctx.params.get('studentId');

    if (ctx.user.role === ROLES.STUDENT) {
      const student = db.query('students', (item) => item.userId === ctx.user.id)[0];
      return weeklyHTML(db.listSchedules().filter((item) => item.studentId === student?.id));
    }

    if (ctx.user.role === ROLES.TEACHER || requestedStudent) {
      if (ctx.user.role === ROLES.TEACHER) {
        const teacher = db.query('teachers', (item) => item.userId === ctx.user.id)[0];
        const subjectIds = db.listSubjects().filter((item) => item.teacherId === teacher?.id).map((item) => item.id);
        return weeklyHTML(
          db.listSchedules().filter((item) => subjectIds.includes(item.subjectId)),
          { showStudent: true, title: 'Horarios de mis materias' },
        );
      }
      const student = db.studentById(requestedStudent);
      return weeklyHTML(db.listSchedules().filter((item) => item.studentId === requestedStudent), {
        title: `Horario de ${student ? `${student.user?.firstName} ${student.user?.lastName}` : 'estudiante'}`,
      });
    }

    return `${pageHeader({
      title: 'Horarios',
      subtitle: 'Asigna clases a alumnos de forma individual o por grupo.',
      actions: `${button('Carga por grupo', { action: 'bulk', iconName: 'upload' })}
        ${button('Nuevo horario', { action: 'create', iconName: 'plus', variant: 'primary' })}`,
    })}
    ${toolbar({
      searchPlaceholder: 'Buscar alumno o materia...',
      filters: `<select class="field__input toolbar__select" data-filter-day aria-label="Filtrar por día">
        <option value="">Todos los días</option>${DAYS.map((day) => `<option value="${day.value}">${day.label}</option>`).join('')}
      </select>`,
    })}
    <section class="panel"><div class="panel__body panel__body--flush">
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Estudiante</th><th>Materia</th><th>Día</th><th>Horario</th><th>Aula</th><th>Acciones</th></tr></thead>
        <tbody id="schedules-rows"></tbody>
      </table></div>
    </div></section>`;
  },

  mount(root, ctx) {
    if (ctx.user.role !== ROLES.ADMIN || ctx.params.get('studentId')) return;

    const tbody = qs('#schedules-rows', root);
    const search = qs('[data-filter-search]', root);
    const dayFilter = qs('[data-filter-day]', root);

    const refresh = () => {
      const term = normalizeText(search.value.trim());
      const day = dayFilter.value;
      const list = db.listSchedules().filter((item) => {
        const haystack = normalizeText(`${item.student?.user?.firstName} ${item.student?.user?.lastName} ${item.student?.matricula} ${item.subject?.name}`);
        return (!term || haystack.includes(term)) && (!day || item.day === day);
      });
      tbody.innerHTML = list.length
        ? list.map((item) => `<tr>
            <td><strong>${h(`${item.student?.user?.firstName ?? ''} ${item.student?.user?.lastName ?? ''}`.trim())}</strong><br><span class="cell-meta">${h(item.student?.matricula ?? '')}</span></td>
            <td>${h(item.subject?.name ?? '—')}</td>
            <td>${badge(item.day, 'info')}</td>
            <td>${h(item.start)} – ${h(item.end)}</td>
            <td>${h(item.classroom || '—')}</td>
            <td class="table-actions">
              <button class="icon-btn" type="button" data-edit="${h(item.id)}" aria-label="Editar">${icon('edit')}</button>
              <button class="icon-btn icon-btn--danger" type="button" data-delete="${h(item.id)}" aria-label="Eliminar">${icon('trash')}</button>
            </td>
          </tr>`).join('')
        : `<tr><td colspan="6">${emptyState({ title: 'Sin horarios', message: 'Asigna un horario o usa la carga por grupo.', iconName: 'clock' })}</td></tr>`;
    };

    const openForm = (schedule = null) => {
      const editing = Boolean(schedule);
      openFormModal({
        title: editing ? 'Editar horario' : 'Nuevo horario',
        fields: scheduleFields(schedule?.studentId ?? ''),
        values: schedule ?? {},
        submitLabel: editing ? 'Guardar cambios' : 'Asignar horario',
        onSubmit: (data) => {
          validateTimes(data);
          if (editing) db.updateSchedule(schedule.id, data);
          else db.createSchedule(data);
          toast(editing ? 'Horario actualizado.' : 'Horario asignado.', 'success');
          refresh();
        },
      });
    };

    const openBulk = () => {
      openFormModal({
        title: 'Cargar horario por grupo',
        fields: bulkFields(),
        submitLabel: 'Aplicar a todos',
        note: 'Se creará el horario para cada alumno del grupo. Las horas que se crucen con otro horario se omitirán.',
        onSubmit: (data) => {
          validateTimes(data);
          const students = db.listStudents().filter((item) => item.grupo === data.grupo);
          if (!students.length) throw new Error('No hay alumnos en ese grupo.');
          const enroll = Array.isArray(data.enroll) ? data.enroll.includes('yes') : data.enroll === 'yes';
          let created = 0;
          students.forEach((student) => {
            try {
              db.createSchedule({
                studentId: student.id, subjectId: data.subjectId, day: data.day,
                start: data.start, end: data.end, classroom: data.classroom,
              });
              created += 1;
              if (enroll && !student.subjectIds?.includes(data.subjectId)) {
                db.patch('students', student.id, { subjectIds: [...(student.subjectIds ?? []), data.subjectId] });
              }
            } catch {
              // Horario duplicado o traslapado: se omite este alumno.
            }
          });
          toast(`Horario aplicado a ${created} de ${students.length} alumnos.`, 'success', 6000);
          refresh();
        },
      });
    };

    search?.addEventListener('input', refresh);
    dayFilter?.addEventListener('change', refresh);
    delegate(root, 'click', '[data-action="create"]', () => openForm());
    delegate(root, 'click', '[data-action="bulk"]', openBulk);
    delegate(root, 'click', '[data-edit]', (event, button) => openForm(db.get('schedules', button.dataset.edit)));
    delegate(root, 'click', '[data-delete]', async (event, button) => {
      const schedule = db.get('schedules', button.dataset.delete);
      if (!schedule) return;
      const confirmed = await confirmDialog({
        title: 'Eliminar horario', message: '¿Eliminar este horario del alumno?', confirmLabel: 'Eliminar',
      });
      if (!confirmed) return;
      db.remove('schedules', schedule.id);
      toast('Horario eliminado.', 'success');
      refresh();
    });

    refresh();
  },
};

export default schedulesView;
