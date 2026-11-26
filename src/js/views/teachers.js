/** Administración de profesores (solo administrador). */

import * as db from '../core/db.js';
import { h, qs, delegate } from '../core/dom.js';
import {
  badge, button, confirmDialog, emptyState, openFormModal, pageHeader, toast, toolbar,
} from '../core/ui.js';
import { normalizeText } from '../core/utils.js';
import { icon } from '../components/icons.js';

const fields = (editing) => [
  { name: 'firstName', label: 'Nombre(s)', required: true },
  { name: 'lastName', label: 'Apellidos', required: true },
  { name: 'email', label: 'Correo institucional', type: 'email', required: true },
  { name: 'username', label: 'Usuario', required: true },
  {
    name: 'password', label: editing ? 'Nueva contraseña (opcional)' : 'Contraseña',
    type: 'password', required: !editing, minlength: 6,
  },
  { name: 'phone', label: 'Teléfono', type: 'tel' },
  { name: 'departamento', label: 'Departamento', full: true },
];

const teachersView = {
  render() {
    return `${pageHeader({
      title: 'Profesores',
      subtitle: 'Registra docentes para asignarles materias y tareas.',
      actions: button('Nuevo profesor', { action: 'create', iconName: 'plus', variant: 'primary' }),
    })}
    ${toolbar({ searchPlaceholder: 'Buscar por nombre, usuario o departamento...' })}
    <section class="panel"><div class="panel__body panel__body--flush">
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Profesor</th><th>Usuario</th><th>Departamento</th><th>Teléfono</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody id="teachers-rows"></tbody>
      </table></div>
    </div></section>`;
  },

  mount(root) {
    const tbody = qs('#teachers-rows', root);
    const search = qs('[data-filter-search]', root);

    const refresh = () => {
      const term = normalizeText(search.value.trim());
      const list = db.listTeachers().filter((teacher) =>
        normalizeText(
          `${teacher.user?.firstName} ${teacher.user?.lastName} ${teacher.user?.username} ${teacher.departamento}`,
        ).includes(term),
      );
      tbody.innerHTML = list.length
        ? list.map((teacher) => `<tr>
            <td><strong>${h(`${teacher.user?.firstName ?? ''} ${teacher.user?.lastName ?? ''}`)}</strong><br><span class="cell-meta">${h(teacher.user?.email ?? '')}</span></td>
            <td>${h(teacher.user?.username ?? '')}</td>
            <td>${h(teacher.departamento || '—')}</td>
            <td>${h(teacher.user?.phone || '—')}</td>
            <td>${teacher.user?.active === false ? badge('Inactivo', 'danger') : badge('Activo', 'success')}</td>
            <td class="table-actions">
              <button class="icon-btn" type="button" data-edit="${h(teacher.id)}" aria-label="Editar">${icon('edit')}</button>
              <button class="icon-btn icon-btn--danger" type="button" data-delete="${h(teacher.id)}" aria-label="Eliminar">${icon('trash')}</button>
            </td>
          </tr>`).join('')
        : `<tr><td colspan="6">${emptyState({ title: 'No hay profesores', message: 'Registra al primer docente.', iconName: 'user' })}</td></tr>`;
    };

    const openForm = (teacher = null) => {
      const editing = Boolean(teacher);
      openFormModal({
        title: editing ? 'Editar profesor' : 'Registrar profesor',
        fields: fields(editing),
        values: teacher ? { ...teacher.user, ...teacher, password: '' } : {},
        submitLabel: editing ? 'Guardar cambios' : 'Registrar',
        onSubmit: (data) => {
          if (data.password && data.password.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');
          if (editing) {
            db.updateTeacher(teacher.id, data);
            toast('Profesor actualizado.', 'success');
          } else {
            db.createTeacher(data);
            toast('Profesor registrado.', 'success');
          }
          refresh();
        },
      });
    };

    search?.addEventListener('input', refresh);
    delegate(root, 'click', '[data-action="create"]', () => openForm());
    delegate(root, 'click', '[data-edit]', (event, button) => openForm(db.teacherById(button.dataset.edit)));
    delegate(root, 'click', '[data-delete]', async (event, button) => {
      const teacher = db.teacherById(button.dataset.delete);
      if (!teacher) return;
      const confirmed = await confirmDialog({
        title: 'Eliminar profesor',
        message: `¿Eliminar a ${teacher.user?.firstName} ${teacher.user?.lastName}?`,
        confirmLabel: 'Eliminar',
      });
      if (!confirmed) return;
      try {
        db.deleteTeacher(teacher.id);
        toast('Profesor eliminado.', 'success');
        refresh();
      } catch (error) {
        toast(error.message, 'error');
      }
    });

    refresh();
  },
};

export default teachersView;
