/** Enrutador por hash con protección de rutas por rol. */

import { currentUser } from './auth.js';
import { navigate, parseHash } from './navigation.js';
import { findRoute, homeRouteFor } from './routes.js';
import { renderLayout, mountLayout } from '../components/layout.js';
import { toast } from './ui.js';
import { h } from './dom.js';
import { icon } from '../components/icons.js';

/** Sustituye #app para que no se acumulen listeners de vistas anteriores. */
function freshContainer(root) {
  const container = document.createElement('div');
  container.id = root.id;
  root.replaceWith(container);
  return container;
}

function notFoundHTML() {
  return `<section class="home-hero">
    <h1 class="home-hero__title">Página no encontrada</h1>
    <p class="home-hero__subtitle">La sección que intentas abrir no existe.</p>
    <p><a class="btn btn--primary" href="#/app/home">${icon('home', 'btn__icon')}<span>Volver al panel</span></a></p>
  </section>`;
}

function errorHTML(error) {
  return `<section class="alert alert--warning"><strong>Error al mostrar esta sección.</strong><span>${h(error.message)}</span></section>`;
}

export function renderCurrent() {
  const root = document.getElementById('app');
  if (!root) return;

  const { path, params } = parseHash();
  const route = findRoute(path);
  const user = currentUser();
  const isGuestRoute = route?.roles.includes('guest');

  if (!route) {
    if (user) {
      const container = freshContainer(root);
      container.innerHTML = renderLayout(notFoundHTML(), { user, path, params });
      mountLayout(container);
    } else {
      navigate('/login', { replace: true });
    }
    return;
  }

  if (isGuestRoute && user) {
    navigate(homeRouteFor(user.role), { replace: true });
    return;
  }
  if (!isGuestRoute && !user) {
    navigate('/login', { replace: true });
    return;
  }
  if (!isGuestRoute && !route.roles.includes(user.role)) {
    toast('No tienes permiso para acceder a esa sección.', 'error');
    navigate(homeRouteFor(user.role), { replace: true });
    return;
  }

  const container = freshContainer(root);

  const ctx = { user, path, params, route };
  let content;
  try {
    content = route.view.render(ctx);
  } catch (error) {
    console.error('[AguilApp] Error de renderizado', error);
    content = errorHTML(error);
  }

  const useShell = route.layout !== 'auth';
  container.innerHTML = useShell ? renderLayout(content, ctx) : content;
  if (useShell) mountLayout(container);

  try {
    route.view.mount?.(container, ctx);
  } catch (error) {
    console.error('[AguilApp] Error al inicializar la vista', error);
    toast('Ocurrió un problema al cargar la vista.', 'error');
  }

  document.title = `${route.title} | AguilApp`;
  window.scrollTo(0, 0);
}

export function startRouter() {
  window.addEventListener('hashchange', renderCurrent);
  window.addEventListener('aguilapp:navigate', renderCurrent);
  renderCurrent();
}
