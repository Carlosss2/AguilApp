/** Catálogo de materias: administración para admin/profesor, consulta para alumnos. */

import { ROLES, SUBJECT_COLORS } from '../core/constants.js';
import * as db from '../core/db.js';
import { h, qs, delegate } from '../core/dom.js';
import {
  badge, button, confirmDialog, emptyState, openFormModal, pageHeader, toast, toolbar,
} from '../core/ui.js';
import { normalizeText } from '../core/utils.js';
import { icon } from '../components/icons.js';

function fieldsFor(ctx) {
  const teachers = db.listTeachers();
  const ownTeacher = teachers.find((teacher) => teacher.userId === ctx.user.id);
  return [
    { name: 'code', label: 'Código', required: true, placeholder: 'Ej. IS-301' },
    { name: 'name', label: 'Nombre de la materia', required: true, full: true },
    { name: 'carrera', label: 'Carrera' },
    { name: 'semester', label: 'Semestre', type: 'number', min: 1, max: 12, value: 1 },
    { name: 'credits', label: 'Créditos', type: 'number', min: 0, max: 30, value: 0 },
    {
      name: 'teacherId', label: 'Profesor',
      options: [
        { value: '', label: 'Sin asignar' },
        ...(ctx.user.role === ROLES.TEACHER && ownTeacher
          ? [{ value: ownTeacher.id, label: `${ownTeacher.user?.firstName} ${ownTeacher.user?.lastName}` }]
          : teachers.map((teacher) => ({
              value: teacher.id,
              label: `${teacher.user?.firstName ?? ''} ${teacher.user?.lastName ?? ''}`.trim(),
            }))),
      ],
    },
    {
      name: 'color', label: 'Color de identificación',
      options: SUBJECT_COLORS.map((color) => ({ value: color, label: color })),
      value: SUBJECT_COLORS[0],
    },
  ];
}

function managementHTML(ctx) {
  return `${pageHeader({
    title: 'Materias',
    subtitle: ctx.user.role === ROLES.ADMIN
      ? 'Administra el catálogo de materias y asígnelas a un profesor.'
      : 'Crea y administra las materias que imparten tus clases.',
    actions: button('Nueva materia', { action: 'create', iconName: 'plus', variant: 'primary' }),
  })}
  ${toolbar({ searchPlaceholder: 'Buscar por código, nombre o profesor...' })}
  <section class="panel"><div class="panel__body panel__body--flush">
    <div class="table-wrap"><table class="data-table">
      <thead><tr><th>Código</th><th>Materia</th><th>Profesor</th><th>Semestre</th><th>Créditos</th><th>Acciones</th></tr></thead>
      <tbody id="subjects-rows"></tbody>
    </table></div>
  </div></section>`;
}

function studentHTML(ctx) {
  const student = db.query('students', (item) => item.userId === ctx.user.id)[0];
  const subjects = db.listSubjects().filter((item) => student?.subjectIds?.includes(item.id));
  return `${pageHeader({ title: 'Mis materias', subtitle: 'Materias inscritas en tu plan de estudios.' })}
    ${subjects.length
      ? `<div class="subject-grid">${subjects.map((subject) => `
          <article class="subject-card" style="--subject-color:${h(subject.color || '#c4577b')}">
            <header class="subject-card__head"><span class="subject-card__code">${h(subject.code)}</span>${badge(`${subject.credits} créditos`, 'info')}</header>
            <h2 class="subject-card__title">${h(subject.name)}</h2>
            <p class="subject-card__meta">${h(subject.teacher ? `${subject.teacher.user?.firstName} ${subject.teacher.user?.lastName}` : 'Sin profesor asignado')}</p>
            <p class="subject-card__meta">Semestre ${h(subject.semester)} · ${h(subject.carrera || '—')}</p>
            <footer class="subject-card__foot"><a class="info-card__link" href="#/app/horarios">Ver horario →</a></footer>
          </article>`).join('')}</div>`
      : emptyState({
          title: 'Sin materias inscritas',
          message: 'Contacta al administrador para que te inscriba a tus materias.',
          iconName: 'book',
        })}`;
}

const subjectsView = {
  render(ctx) {
    return ctx.user.role === ROLES.STUDENT ? studentHTML(ctx) : managementHTML(ctx);
  },

  mount(root, ctx) {
    if (ctx.user.role === ROLES.STUDENT) return;

    const tbody = qs('#subjects-rows', root);
    const search = qs('[data-filter-search]', root);
    const ownTeacher = db.query('teachers', (item) => item.userId === ctx.user.id)[0];

    const visible = () =>
      db.listSubjects().filter((item) =>
        ctx.user.role === ROLES.ADMIN || item.teacherId === ownTeacher?.id,
      );

    const refresh = () => {
      const term = normalizeText(search.value.trim());
      const list = visible().filter((item) =>
        normalizeText(`${item.code} ${item.name} ${item.carrera} ${item.teacher?.user?.firstName} ${item.teacher?.user?.lastName}`).includes(term),
      );
      tbody.innerHTML = list.length
        ? list.map((subject) => `<tr>
            <td><span class="subject-dot" style="background:${h(subject.color)}"></span>${h(subject.code)}</td>
            <td><strong>${h(subject.name)}</strong></td>
            <td>${h(subject.teacher ? `${subject.teacher.user?.firstName ?? ''} ${subject.teacher.user?.lastName ?? ''}`.trim() : '—')}</td>
            <td>${h(subject.semester)}</td>
            <td>${h(subject.credits)}</td>
            <td class="table-actions">
              <button class="icon-btn" type="button" data-edit="${h(subject.id)}" aria-label="Editar">${icon('edit')}</button>
              <button class="icon-btn icon-btn--danger" type="button" data-delete="${h(subject.id)}" aria-label="Eliminar">${icon('trash')}</button>
            </td>
          </tr>`).join('')
        : `<tr><td colspan="6">${emptyState({ title: 'No hay materias', message: 'Crea una materia nueva.', iconName: 'book' })}</td></tr>`;
    };

    const openForm = (subject = null) => {
      const editing = Boolean(subject);
      openFormModal({
        title: editing ? 'Editar materia' : 'Nueva materia',
        fields: fieldsFor(ctx),
        values: subject ?? {},
        submitLabel: editing ? 'Guardar cambios' : 'Crear materia',
        onSubmit: (data) => {
          if (ctx.user.role === ROLES.TEACHER && ownTeacher) data.teacherId = ownTeacher.id;
          if (editing) {
            db.updateSubject(subject.id, data);
            toast('Materia actualizada.', 'success');
          } else {
            db.createSubject(data);
            toast('Materia creada.', 'success');
          }
          refresh();
        },
      });
    };

    search?.addEventListener('input', refresh);
    delegate(root, 'click', '[data-action="create"]', () => openForm());
    delegate(root, 'click', '[data-edit]', (event, button) => openForm(db.get('subjects', button.dataset.edit)));
    delegate(root, 'click', '[data-delete]', async (event, button) => {
      const subject = db.get('subjects', button.dataset.delete);
      if (!subject) return;
      const confirmed = await confirmDialog({
        title: 'Eliminar materia',
        message: `¿Eliminar "${subject.name}"? Se borrarán sus horarios, tareas y calificaciones asociadas.`,
        confirmLabel: 'Eliminar',
      });
      if (!confirmed) return;
      db.deleteSubject(subject.id);
      toast('Materia eliminada.', 'success');
      refresh();
    });

    refresh();
  },
};

export default subjectsView;
