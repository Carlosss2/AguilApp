/** Administración de estudiantes: alta, edición, baja e inscripción a materias. */

import { SHIFTS } from '../core/constants.js';
import * as db from '../core/db.js';
import { navigate } from '../core/navigation.js';
import { h, qs, delegate } from '../core/dom.js';
import {
  badge, button, confirmDialog, emptyState, fieldHTML, openFormModal, pageHeader, toast, toolbar,
} from '../core/ui.js';
import { normalizeText } from '../core/utils.js';
import { icon } from '../components/icons.js';

function subjectsForCheckboxes() {
  return db.listSubjects().map((subject) => ({
    value: subject.id,
    label: `${subject.code} · ${subject.name}`,
  }));
}

function studentFields(isEditing) {
  return [
    { name: 'firstName', label: 'Nombre(s)', required: true },
    { name: 'lastName', label: 'Apellidos', required: true },
    { name: 'email', label: 'Correo institucional', type: 'email', required: true },
    { name: 'username', label: 'Usuario', required: true, help: 'Se usa para iniciar sesión.' },
    {
      name: 'password', label: isEditing ? 'Nueva contraseña (opcional)' : 'Contraseña',
      type: 'password', required: !isEditing, help: isEditing ? 'Déjalo vacío para conservar la actual.' : 'Mínimo 6 caracteres.',
      minlength: 6,
    },
    { name: 'matricula', label: 'Matrícula', required: true },
    { name: 'carrera', label: 'Carrera' },
    { name: 'grupo', label: 'Grupo' },
    { name: 'turno', label: 'Turno', options: [{ value: '', label: 'Selecciona...' }, ...SHIFTS] },
    { name: 'curp', label: 'CURP' },
    { name: 'phone', label: 'Teléfono', type: 'tel' },
    { name: 'direccion', label: 'Dirección', full: true },
    { name: 'vigenciaDesde', label: 'Vigencia desde', type: 'date' },
    { name: 'vigenciaHasta', label: 'Vigencia hasta', type: 'date' },
    {
      name: 'subjectIds', label: 'Materias inscritas', type: 'checkboxes', full: true,
      checkboxOptions: subjectsForCheckboxes(),
    },
  ];
}

function valuesFromStudent(student) {
  if (!student) return {};
  return {
    ...student.user,
    ...student,
    password: '',
    subjectIds: student.subjectIds ?? [],
  };
}

function rowsHTML(students) {
  if (!students.length) {
    return `<tr><td colspan="6">${emptyState({ title: 'No hay alumnos', message: 'Registra al primer estudiante o ajusta los filtros.', iconName: 'users' })}</td></tr>`;
  }
  return students
    .map(
      (student) => `<tr>
        <td><strong>${h(`${student.user?.firstName ?? ''} ${student.user?.lastName ?? ''}`)}</strong><br><span class="cell-meta">${h(student.user?.email ?? '')}</span></td>
        <td>${h(student.matricula)}</td>
        <td>${h(student.carrera)}</td>
        <td>${h(student.grupo)}</td>
        <td>${student.user?.active === false ? badge('Inactivo', 'danger') : badge('Activo', 'success')}</td>
        <td class="table-actions">
          <button class="icon-btn" type="button" data-view="${h(student.id)}" title="Ver horario" aria-label="Ver horario">${icon('user')}</button>
          <button class="icon-btn" type="button" data-edit="${h(student.id)}" title="Editar" aria-label="Editar">${icon('edit')}</button>
          <button class="icon-btn icon-btn--danger" type="button" data-delete="${h(student.id)}" title="Eliminar" aria-label="Eliminar">${icon('trash')}</button>
        </td>
      </tr>`,
    )
    .join('');
}

const studentsView = {
  render() {
    const groups = [...new Set(db.listStudents().map((item) => item.grupo).filter(Boolean))].sort();
    return `${pageHeader({
      title: 'Estudiantes',
      subtitle: 'Registra alumnos, administra sus datos y sus materias inscritas.',
      actions: button('Nuevo estudiante', { action: 'create', iconName: 'plus', variant: 'primary' }),
    })}
    ${toolbar({
      searchPlaceholder: 'Buscar por nombre, matrícula o correo...',
      filters: `<select class="field__input toolbar__select" data-filter-group aria-label="Filtrar por grupo">
        <option value="">Todos los grupos</option>${groups.map((group) => `<option value="${h(group)}">${h(group)}</option>`).join('')}
      </select>`,
    })}
    <section class="panel">
      <div class="panel__body panel__body--flush">
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Estudiante</th><th>Matrícula</th><th>Carrera</th><th>Grupo</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody id="students-rows"></tbody>
        </table></div>
      </div>
    </section>`;
  },

  mount(root) {
    const tbody = qs('#students-rows', root);
    const searchInput = qs('[data-filter-search]', root);
    const groupSelect = qs('[data-filter-group]', root);

    const refresh = () => {
      const term = normalizeText(searchInput.value.trim());
      const group = groupSelect.value;
      const students = db.listStudents().filter((student) => {
        const haystack = normalizeText(
          `${student.user?.firstName} ${student.user?.lastName} ${student.matricula} ${student.user?.email}`,
        );
        return (!term || haystack.includes(term)) && (!group || student.grupo === group);
      });
      tbody.innerHTML = rowsHTML(students);
    };

    const openForm = (student = null) => {
      const editing = Boolean(student);
      openFormModal({
        title: editing ? 'Editar estudiante' : 'Registrar estudiante',
        fields: studentFields(editing),
        values: valuesFromStudent(student),
        submitLabel: editing ? 'Guardar cambios' : 'Registrar',
        note: editing ? '' : 'El alumno podrá iniciar sesión con el usuario y contraseña indicados.',
        onSubmit: (data) => {
          if (data.password && data.password.length < 6) {
            throw new Error('La contraseña debe tener al menos 6 caracteres.');
          }
          data.subjectIds = Array.isArray(data.subjectIds)
            ? data.subjectIds
            : data.subjectIds
              ? [data.subjectIds]
              : [];
          if (editing) {
            db.updateStudent(student.id, data);
            toast('Estudiante actualizado.', 'success');
          } else {
            db.createStudent(data);
            toast('Estudiante registrado correctamente.', 'success');
          }
          refresh();
        },
      });
    };

    searchInput?.addEventListener('input', refresh);
    groupSelect?.addEventListener('change', refresh);
    delegate(root, 'click', '[data-action="create"]', () => openForm());
    delegate(root, 'click', '[data-edit]', (event, button) =>
      openForm(db.studentById(button.dataset.edit)),
    );
    delegate(root, 'click', '[data-view]', (event, button) =>
      navigate(`/app/horarios?studentId=${encodeURIComponent(button.dataset.view)}`),
    );
    delegate(root, 'click', '[data-delete]', async (event, button) => {
      const student = db.studentById(button.dataset.delete);
      if (!student) return;
      const confirmed = await confirmDialog({
        title: 'Eliminar estudiante',
        message: `¿Eliminar a ${student.user?.firstName} ${student.user?.lastName}? También se borrarán sus horarios, entregas y calificaciones.`,
        confirmLabel: 'Eliminar',
      });
      if (!confirmed) return;
      db.deleteStudent(student.id);
      toast('Estudiante eliminado.', 'success');
      refresh();
    });

    refresh();
  },
};

export default studentsView;
