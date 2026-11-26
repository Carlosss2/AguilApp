/** Perfil del usuario en sesión: datos personales y cambio de contraseña. */

import * as db from '../core/db.js';
import { changePassword } from '../core/auth.js';
import { navigate } from '../core/navigation.js';
import { qs } from '../core/dom.js';
import { pageHeader, panel, toast, fieldHTML } from '../core/ui.js';
import { ROLE_LABELS } from '../core/constants.js';
import { formatDate, initials } from '../core/utils.js';
import { icon } from '../components/icons.js';

const profileView = {
  render(ctx) {
    const user = ctx.user;
    const student = db.query('students', (item) => item.userId === user.id)[0];
    const teacher = db.query('teachers', (item) => item.userId === user.id)[0];

    const personalFields = [
      { name: 'firstName', label: 'Nombre(s)', value: user.firstName, required: true },
      { name: 'lastName', label: 'Apellidos', value: user.lastName, required: true },
      { name: 'email', label: 'Correo', type: 'email', value: user.email, required: true },
      { name: 'phone', label: 'Teléfono', type: 'tel', value: user.phone },
      { name: 'username', label: 'Usuario', value: user.username, required: true },
      {
        name: 'roleLabel', label: 'Rol', value: ROLE_LABELS[user.role], disabled: true,
      },
    ];
    if (student) {
      personalFields.push(
        { name: 'matricula', label: 'Matrícula', value: student.matricula, required: true },
        { name: 'carrera', label: 'Carrera', value: student.carrera },
        { name: 'grupo', label: 'Grupo', value: student.grupo },
        { name: 'curp', label: 'CURP', value: student.curp },
        { name: 'direccion', label: 'Dirección', value: student.direccion, full: true },
      );
    }
    if (teacher) {
      personalFields.push({ name: 'departamento', label: 'Departamento', value: teacher.departamento, full: true });
    }

    return `${pageHeader({ title: 'Mi perfil', subtitle: 'Actualiza tus datos personales y de acceso.' })}
      <div class="dashboard-columns">
        ${panel({
          title: 'Datos personales',
          body: `<div class="profile-summary">
              <div class="user-chip__avatar user-chip__avatar--lg">${initials(user.firstName, user.lastName)}</div>
              <div><strong>${user.firstName} ${user.lastName}</strong><p class="cell-meta">Miembro desde ${formatDate(user.createdAt?.slice(0, 10))}</p></div>
            </div>
            <form id="profile-form" class="form-grid" novalidate>
              ${personalFields.map(fieldHTML).join('')}
              <div class="field field--full"><button class="btn btn--primary" type="submit">Guardar cambios</button></div>
            </form>`,
        })}
        ${panel({
          title: 'Seguridad',
          body: `<form id="password-form" class="form-grid" novalidate>
              ${fieldHTML({ name: 'current', label: 'Contraseña actual', type: 'password', required: true, full: true })}
              ${fieldHTML({ name: 'next', label: 'Nueva contraseña', type: 'password', required: true, minlength: 6, full: true, help: 'Mínimo 6 caracteres.' })}
              ${fieldHTML({ name: 'confirm', label: 'Confirmar contraseña', type: 'password', required: true, full: true })}
              <div class="field field--full"><button class="btn btn--ghost" type="submit">${icon('check', 'btn__icon')}<span>Cambiar contraseña</span></button></div>
            </form>`,
        })}
      </div>`;
  },

  mount(root, ctx) {
    const user = ctx.user;
    const student = db.query('students', (item) => item.userId === user.id)[0];
    const teacher = db.query('teachers', (item) => item.userId === user.id)[0];

    qs('#profile-form', root)?.addEventListener('submit', (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form).entries());
      try {
        db.patch('users', user.id, {
          firstName: data.firstName.trim(),
          lastName: data.lastName.trim(),
          email: data.email.trim(),
          phone: data.phone ?? '',
          username: data.username.trim(),
        });
        if (student) {
          db.patch('students', student.id, {
            matricula: data.matricula,
            carrera: data.carrera ?? '',
            grupo: data.grupo ?? '',
            curp: data.curp ?? '',
            direccion: data.direccion ?? '',
          });
        }
        if (teacher) db.patch('teachers', teacher.id, { departamento: data.departamento ?? '' });
        toast('Perfil actualizado.', 'success');
        navigate(ctx.path);
      } catch (error) {
        toast(error.message, 'error');
      }
    });

    qs('#password-form', root)?.addEventListener('submit', (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form).entries());
      try {
        if (data.next !== data.confirm) throw new Error('Las contraseñas nuevas no coinciden.');
        changePassword(user, data.current, data.next);
        form.reset();
        toast('Contraseña actualizada.', 'success');
      } catch (error) {
        toast(error.message, 'error');
      }
    });
  },
};

export default profileView;
