/** Tareas: creación por profesores/admin, entrega por estudiantes. */

import { ROLES, TASK_PRIORITIES } from '../core/constants.js';
import * as db from '../core/db.js';
import { h, qs, delegate } from '../core/dom.js';
import {
  badge, button, confirmDialog, emptyState, openFormModal, openInfoModal, pageHeader, toast, toolbar,
} from '../core/ui.js';
import { formatDate, normalizeText } from '../core/utils.js';
import { icon } from '../components/icons.js';

function subjectOptions(ctx) {
  const subjects = db.listSubjects();
  const teacher = db.query('teachers', (item) => item.userId === ctx.user.id)[0];
  const available = ctx.user.role === ROLES.TEACHER
    ? subjects.filter((item) => item.teacherId === teacher?.id)
    : subjects;
  return [
    { value: '', label: 'Selecciona una materia...' },
    ...available.map((item) => ({ value: item.id, label: `${item.code} · ${item.name}` })),
  ];
}

function visibleTasks(ctx) {
  const student = db.query('students', (item) => item.userId === ctx.user.id)[0];
  const teacher = db.query('teachers', (item) => item.userId === ctx.user.id)[0];
  return db.listTasks().filter((task) => {
    if (ctx.user.role === ROLES.STUDENT) return student?.subjectIds?.includes(task.subjectId);
    if (ctx.user.role === ROLES.TEACHER) {
      return db.get('subjects', task.subjectId)?.teacherId === teacher?.id;
    }
    return true;
  });
}

function priorityTone(priority) {
  if (priority === 'Urgente') return 'danger';
  if (priority === 'Alta') return 'warning';
  return 'info';
}

const tasksView = {
  render(ctx) {
    const manageable = ctx.user.role !== ROLES.STUDENT;
    return `${pageHeader({
      title: 'Tareas',
      subtitle: manageable
        ? 'Asigna trabajos a tus materias y revisa las entregas.'
        : 'Consulta tus tareas y entrega tus trabajos.',
      actions: manageable ? button('Nueva tarea', { action: 'create', iconName: 'plus', variant: 'primary' }) : '',
    })}
    ${toolbar({ searchPlaceholder: 'Buscar tarea o materia...' })}
    <section class="panel"><div class="panel__body panel__body--flush">
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Tarea</th><th>Materia</th><th>Fecha de entrega</th><th>Prioridad</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody id="tasks-rows"></tbody>
      </table></div>
    </div></section>`;
  },

  mount(root, ctx) {
    const tbody = qs('#tasks-rows', root);
    const search = qs('[data-filter-search]', root);
    const manageable = ctx.user.role !== ROLES.STUDENT;
    const student = db.query('students', (item) => item.userId === ctx.user.id)[0];

    const refresh = () => {
      const term = normalizeText(search.value.trim());
      const list = visibleTasks(ctx).filter((task) =>
        normalizeText(`${task.title} ${task.subject?.name ?? ''}`).includes(term),
      );
      tbody.innerHTML = list.length
        ? list.map((task) => {
            const submission = task.submissions.find((item) => item.studentId === student?.id);
            const overdue = task.dueDate < new Date().toISOString().slice(0, 10) && !submission;
            let status;
            if (!manageable) {
              status = submission
                ? badge('Entregada', 'success')
                : overdue
                  ? badge('Vencida', 'danger')
                  : badge('Pendiente', 'warning');
            } else {
              status = badge(`${task.submissions.length} entrega(s)`, task.submissions.length ? 'success' : 'neutral');
            }
            const actions = manageable
              ? `<button class="icon-btn" type="button" data-submissions="${h(task.id)}" title="Ver entregas" aria-label="Ver entregas">${icon('eye')}</button>
                 <button class="icon-btn" type="button" data-edit="${h(task.id)}" aria-label="Editar">${icon('edit')}</button>
                 <button class="icon-btn icon-btn--danger" type="button" data-delete="${h(task.id)}" aria-label="Eliminar">${icon('trash')}</button>`
              : `<button class="btn btn--sm ${submission ? 'btn--ghost' : 'btn--primary'}" type="button" data-submit="${h(task.id)}">${submission ? 'Ver entrega' : 'Entregar'}</button>`;
            return `<tr>
              <td><strong>${h(task.title)}</strong><br><span class="cell-meta">${h(task.description || '')}</span></td>
              <td>${h(task.subject?.name ?? '—')}</td>
              <td>${formatDate(task.dueDate)}<br><span class="cell-meta">${h(task.dueTime)}</span></td>
              <td>${badge(task.priority, priorityTone(task.priority))}</td>
              <td>${status}</td>
              <td class="table-actions">${actions}</td>
            </tr>`;
          }).join('')
        : `<tr><td colspan="6">${emptyState({ title: 'No hay tareas', message: manageable ? 'Crea una tarea nueva.' : 'No tienes tareas asignadas.', iconName: 'clipboard' })}</td></tr>`;
    };

    const openForm = (task = null) => {
      const editing = Boolean(task);
      openFormModal({
        title: editing ? 'Editar tarea' : 'Nueva tarea',
        submitLabel: editing ? 'Guardar cambios' : 'Publicar tarea',
        values: task ?? { dueTime: '23:59' },
        fields: [
          { name: 'title', label: 'Título', required: true, full: true },
          { name: 'subjectId', label: 'Materia', options: subjectOptions(ctx), required: true },
          {
            name: 'priority', label: 'Prioridad',
            options: TASK_PRIORITIES.map((priority) => ({ value: priority, label: priority })), value: 'Normal',
          },
          { name: 'dueDate', label: 'Fecha de entrega', type: 'date', required: true },
          { name: 'dueTime', label: 'Hora límite', type: 'time', value: '23:59' },
          { name: 'description', label: 'Instrucciones', type: 'textarea', full: true },
        ],
        onSubmit: (data) => {
          if (editing) {
            db.patch('tasks', task.id, { ...data, createdBy: task.createdBy || ctx.user.id });
            toast('Tarea actualizada.', 'success');
          } else {
            db.createTask({ ...data, createdBy: ctx.user.id });
            toast('Tarea publicada.', 'success');
          }
          refresh();
        },
      });
    };

    const openSubmission = (task) => {
      const submission = task.submissions.find((item) => item.studentId === student?.id);
      openFormModal({
        title: submission ? 'Mi entrega' : 'Entregar tarea',
        submitLabel: submission ? 'Actualizar entrega' : 'Confirmar entrega',
        values: submission ?? {},
        note: `Tarea: ${task.title} · Fecha límite: ${formatDate(task.dueDate)}`,
        fields: [{ name: 'comment', label: 'Comentario para el profesor', type: 'textarea', rows: 4, full: true }],
        onSubmit: (data) => {
          db.submitTask(task.id, student.id, data.comment ?? '');
          toast('Entrega registrada.', 'success');
          refresh();
        },
      });
    };

    const openSubmissions = (task) => {
      const list = task.submissions.length
        ? `<ul class="event-list">${task.submissions.map((submission) => {
            const who = db.studentById(submission.studentId);
            return `<li class="event-list__item"><div class="event-list__info">
              <strong>${h(`${who?.user?.firstName ?? ''} ${who?.user?.lastName ?? ''}`.trim() || 'Estudiante')}</strong>
              <span class="event-list__meta">${h(new Date(submission.submittedAt).toLocaleString('es-MX'))}</span>
              ${submission.comment ? `<p>${h(submission.comment)}</p>` : ''}
            </div>${badge('Entregada', 'success')}</li>`;
          }).join('')}</ul>`
        : emptyState({ title: 'Sin entregas', message: 'Aún no hay entregas para esta tarea.', iconName: 'clipboard' });
      openInfoModal({ title: `Entregas: ${task.title}`, bodyHtml: list });
    };

    search?.addEventListener('input', refresh);
    delegate(root, 'click', '[data-action="create"]', () => openForm());
    delegate(root, 'click', '[data-edit]', (event, button) => openForm(db.get('tasks', button.dataset.edit)));
    delegate(root, 'click', '[data-submit]', (event, button) => {
      const task = db.get('tasks', button.dataset.submit);
      if (task && student) openSubmission(db.listTasks().find((item) => item.id === task.id));
    });
    delegate(root, 'click', '[data-submissions]', (event, button) => {
      const task = db.listTasks().find((item) => item.id === button.dataset.submissions);
      if (task) openSubmissions(task);
    });
    delegate(root, 'click', '[data-delete]', async (event, button) => {
      const task = db.get('tasks', button.dataset.delete);
      if (!task) return;
      const confirmed = await confirmDialog({
        title: 'Eliminar tarea', message: `¿Eliminar "${task.title}"?`, confirmLabel: 'Eliminar',
      });
      if (!confirmed) return;
      db.remove('tasks', task.id);
      db.query('submissions', (item) => item.taskId === task.id).forEach((item) =>
        db.remove('submissions', item.id),
      );
      toast('Tarea eliminada.', 'success');
      refresh();
    });

    refresh();
  },
};

export default tasksView;
