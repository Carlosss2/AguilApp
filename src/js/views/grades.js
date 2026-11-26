/** Calificaciones: consulta para alumnos, registro para profesores y administrador. */

import { ROLES } from '../core/constants.js';
import * as db from '../core/db.js';
import { h, qs, delegate } from '../core/dom.js';
import {
  badge, button, confirmDialog, emptyState, openFormModal, pageHeader, toast, toolbar,
} from '../core/ui.js';
import { normalizeText } from '../core/utils.js';
import { icon } from '../components/icons.js';

function gradeFields() {
  return [
    {
      name: 'studentId', label: 'Estudiante', full: true, required: true,
      options: [
        { value: '', label: 'Selecciona un alumno...' },
        ...db.listStudents().map((student) => ({
          value: student.id,
          label: `${student.user?.firstName ?? ''} ${student.user?.lastName ?? ''} · ${student.matricula}`,
        })),
      ],
    },
    {
      name: 'subjectId', label: 'Materia', required: true,
      options: [
        { value: '', label: 'Selecciona una materia...' },
        ...db.listSubjects().map((subject) => ({ value: subject.id, label: `${subject.code} · ${subject.name}` })),
      ],
    },
    {
      name: 'taskId', label: 'Tarea (opcional)',
      options: [
        { value: '', label: 'Sin tarea asociada' },
        ...db.listTasks().map((task) => ({ value: task.id, label: task.title })),
      ],
    },
    { name: 'value', label: 'Calificación (0-100)', type: 'number', min: 0, max: 100, required: true },
    { name: 'comment', label: 'Comentario', type: 'textarea', full: true },
  ];
}

const gradesView = {
  render(ctx) {
    const manageable = ctx.user.role !== ROLES.STUDENT;
    return `${pageHeader({
      title: 'Calificaciones',
      subtitle: manageable ? 'Registra calificaciones por alumno y materia.' : 'Consulta tus resultados académicos.',
      actions: manageable ? button('Nueva calificación', { action: 'create', iconName: 'plus', variant: 'primary' }) : '',
    })}
    ${toolbar({ searchPlaceholder: 'Buscar alumno, materia o tarea...' })}
    <section class="panel"><div class="panel__body panel__body--flush">
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>${manageable ? 'Estudiante' : 'Materia'}</th><th>${manageable ? 'Materia' : 'Tarea'}</th><th>Calificación</th><th>Comentario</th>${manageable ? '<th>Acciones</th>' : ''}</tr></thead>
        <tbody id="grades-rows"></tbody>
      </table></div>
    </div></section>`;
  },

  mount(root, ctx) {
    const tbody = qs('#grades-rows', root);
    const search = qs('[data-filter-search]', root);
    const manageable = ctx.user.role !== ROLES.STUDENT;
    const student = db.query('students', (item) => item.userId === ctx.user.id)[0];

    const visible = () => {
      const list = db.listGrades();
      return manageable ? list : list.filter((item) => item.studentId === student?.id);
    };

    const refresh = () => {
      const term = normalizeText(search.value.trim());
      const list = visible().filter((item) =>
        normalizeText(`${item.student?.user?.firstName} ${item.student?.user?.lastName} ${item.subject?.name} ${item.task?.title ?? ''}`).includes(term),
      );
      const average = list.length
        ? (list.reduce((sum, item) => sum + Number(item.value), 0) / list.length).toFixed(1)
        : null;
      tbody.innerHTML = list.length
        ? `${list.map((item) => {
            const value = Number(item.value);
            const tone = value >= 80 ? 'success' : value >= 60 ? 'warning' : 'danger';
            return `<tr>
              ${manageable ? `<td><strong>${h(`${item.student?.user?.firstName ?? ''} ${item.student?.user?.lastName ?? ''}`.trim())}</strong><br><span class="cell-meta">${h(item.student?.matricula ?? '')}</span></td>` : ''}
              <td><strong>${h(item.subject?.name ?? '—')}</strong>${item.task ? `<br><span class="cell-meta">${h(item.task.title)}</span>` : ''}</td>
              <td>${badge(`${value}`, tone)}</td>
              <td>${h(item.comment || '—')}</td>
              ${manageable ? `<td class="table-actions">
                <button class="icon-btn" type="button" data-edit="${h(item.id)}" aria-label="Editar">${icon('edit')}</button>
                <button class="icon-btn icon-btn--danger" type="button" data-delete="${h(item.id)}" aria-label="Eliminar">${icon('trash')}</button>
              </td>` : ''}
            </tr>`;
          }).join('')}
          ${manageable ? '' : `<tr class="table-summary"><td colspan="4">Promedio general: <strong>${average}</strong></td></tr>`}`
        : `<tr><td colspan="${manageable ? 5 : 4}">${emptyState({ title: 'Sin calificaciones', message: manageable ? 'Registra la primera calificación.' : 'Aún no tienes calificaciones.', iconName: 'chart' })}</td></tr>`;
    };

    const openForm = (grade = null) => {
      const editing = Boolean(grade);
      openFormModal({
        title: editing ? 'Editar calificación' : 'Registrar calificación',
        submitLabel: editing ? 'Guardar cambios' : 'Guardar',
        values: grade ?? {},
        fields: gradeFields(),
        onSubmit: (data) => {
          const value = Number(data.value);
          if (!Number.isFinite(value) || value < 0 || value > 100) {
            throw new Error('La calificación debe estar entre 0 y 100.');
          }
          db.saveGrade(editing ? { ...data, id: grade.id, value } : { ...data, value });
          toast(editing ? 'Calificación actualizada.' : 'Calificación registrada.', 'success');
          refresh();
        },
      });
    };

    search?.addEventListener('input', refresh);
    delegate(root, 'click', '[data-action="create"]', () => openForm());
    delegate(root, 'click', '[data-edit]', (event, button) => openForm(db.get('grades', button.dataset.edit)));
    delegate(root, 'click', '[data-delete]', async (event, button) => {
      const grade = db.get('grades', button.dataset.delete);
      if (!grade) return;
      const confirmed = await confirmDialog({
        title: 'Eliminar calificación', message: '¿Eliminar esta calificación?', confirmLabel: 'Eliminar',
      });
      if (!confirmed) return;
      db.remove('grades', grade.id);
      toast('Calificación eliminada.', 'success');
      refresh();
    });

    refresh();
  },
};

export default gradesView;
