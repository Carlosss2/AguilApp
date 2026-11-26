/** Ajustes: respaldo de datos, reinicio de la demo y cierre de sesión. */

import { KEYS, ROLE_LABELS } from '../core/constants.js';
import * as db from '../core/db.js';
import { logout } from '../core/auth.js';
import { navigate } from '../core/navigation.js';
import { exportSnapshot } from '../core/storage.js';
import { delegate } from '../core/dom.js';
import { button, confirmDialog, pageHeader, panel, toast } from '../core/ui.js';
import { downloadBlob } from '../core/utils.js';
import { icon } from '../components/icons.js';

function count(key) {
  return db.all(key).length;
}

const settingsView = {
  render(ctx) {
    return `${pageHeader({ title: 'Ajustes', subtitle: 'Preferencias y herramientas de la aplicación.' })}
      <div class="dashboard-columns">
        ${panel({
          title: 'Mi cuenta',
          body: `<ul class="list">
            <li class="list__item"><span class="list__main">Usuario</span><span class="list__meta">${ctx.user.username}</span></li>
            <li class="list__item"><span class="list__main">Correo</span><span class="list__meta">${ctx.user.email}</span></li>
            <li class="list__item"><span class="list__main">Rol</span><span class="list__meta">${ROLE_LABELS[ctx.user.role]}</span></li>
          </ul>
          <div class="panel__actions">${button('Cerrar sesión', { action: 'logout', iconName: 'logout', variant: 'ghost' })}</div>`,
        })}
        ${panel({
          title: 'Datos de la aplicación',
          body: `<p class="settings-text">Toda la información se guarda únicamente en el almacenamiento local de este navegador (localStorage). No se usa ninguna API ni servidor.</p>
            <ul class="list">
              <li class="list__item"><span class="list__main">Usuarios</span><span class="list__meta">${count(KEYS.USERS)}</span></li>
              <li class="list__item"><span class="list__main">Estudiantes</span><span class="list__meta">${count(KEYS.STUDENTS)}</span></li>
              <li class="list__item"><span class="list__main">Materias</span><span class="list__meta">${count(KEYS.SUBJECTS)}</span></li>
              <li class="list__item"><span class="list__main">Horarios</span><span class="list__meta">${count(KEYS.SCHEDULES)}</span></li>
              <li class="list__item"><span class="list__main">Eventos</span><span class="list__meta">${count(KEYS.EVENTS)}</span></li>
              <li class="list__item"><span class="list__main">Tareas</span><span class="list__meta">${count(KEYS.TASKS)}</span></li>
            </ul>
            <div class="panel__actions">
              ${button('Exportar respaldo', { action: 'export', iconName: 'download' })}
              ${button('Restablecer demo', { action: 'reset', iconName: 'upload', variant: 'danger' })}
            </div>`,
        })}
      </div>
      <section class="alert alert--info">${icon('settings', 'icon')}<span>Las contraseñas de esta demo se guardan en texto plano en el navegador. No uses contraseñas reales: en un proyecto de producción deben ser hasheadas en un servidor.</span></section>`;
  },

  mount(root) {
    delegate(root, 'click', '[data-action="logout"]', () => {
      logout();
      toast('Sesión cerrada.', 'info');
      navigate('/login', { replace: true });
    });
    delegate(root, 'click', '[data-action="export"]', () => {
      downloadBlob('aguilapp-respaldo.json', exportSnapshot(), 'application/json');
      toast('Respaldo descargado.', 'success');
    });
    delegate(root, 'click', '[data-action="reset"]', async () => {
      const confirmed = await confirmDialog({
        title: 'Restablecer datos',
        message: 'Se borrarán todos los cambios y se cargarán los datos de demostración. ¿Continuar?',
        confirmLabel: 'Restablecer',
      });
      if (!confirmed) return;
      db.resetDemoData();
      logout();
      toast('Datos de demostración restaurados.', 'success');
      navigate('/login', { replace: true });
    });
  },
};

export default settingsView;
