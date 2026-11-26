/**
 * Único componente de navegación de la aplicación. Se renderiza en cada ruta
 * protegida con los enlaces permitidos para el rol en sesión.
 */

import { getNavItems } from '../core/routes.js';
import { PLANTEL_NAME } from '../core/constants.js';
import { displayName, roleLabel } from '../core/auth.js';
import { navigate } from '../core/navigation.js';
import { h, qs } from '../core/dom.js';
import { logout } from '../core/auth.js';
import { icon } from './icons.js';
import { initials } from '../core/utils.js';

let cleanupGlobalListeners = () => {};

export function renderLayout(contentHTML, ctx) {
  const items = getNavItems(ctx.user.role);
  const nav = items
    .map(
      (item) => `<li class="sidebar-nav__item ${ctx.path === item.path ? 'sidebar-nav__item--active' : ''}">
        <a class="sidebar-nav__link" href="#${item.path}" ${ctx.path === item.path ? 'aria-current="page"' : ''}>
          ${icon(item.icon, 'sidebar-nav__icon')}
          <span class="sidebar-nav__label">${h(item.label)}</span>
        </a>
      </li>`,
    )
    .join('');

  return `<div class="app-shell">
    <header class="app-header">
      <div class="app-header__left">
        <button class="app-header__menu-toggle" id="sidebar-toggle" type="button"
          aria-label="Abrir o cerrar menú lateral" aria-expanded="false">
          <span class="app-header__menu-bar"></span>
          <span class="app-header__menu-bar"></span>
          <span class="app-header__menu-bar"></span>
        </button>
        <a class="app-header__brand" href="#/app/home" aria-label="AguilApp - Ir al panel">
          <img class="app-header__logo" src="./src/assets/images/aguilapp-logo.svg" alt="AguilApp" width="34" height="34">
          <span class="app-header__title">AguilApp</span>
        </a>
        <span class="app-header__campus">${h(PLANTEL_NAME)}</span>
      </div>
      <div class="app-header__right">
        <div class="user-chip">
          <div class="user-chip__avatar" aria-hidden="true">${initials(ctx.user.firstName, ctx.user.lastName)}</div>
          <div class="user-chip__info">
            <span class="user-chip__name">${h(displayName(ctx.user))}</span>
            <span class="user-chip__role">${h(roleLabel(ctx.user))}</span>
          </div>
        </div>
      </div>
    </header>

    <aside class="app-sidebar" id="app-sidebar" aria-label="Navegación principal">
      <nav class="sidebar-nav"><ul class="sidebar-nav__list">${nav}</ul></nav>
      <div class="sidebar__footer">
        <div class="sidebar__branding" aria-label="Soy CECyTECH">
          <div class="circulo-aguila" aria-hidden="true">${icon('school', 'sidebar__branding-icon')}</div>
          <p>#Soy<strong>CECyTECH</strong></p>
        </div>
        <button class="sidebar__logout" type="button" id="logout-btn">
          ${icon('logout', 'sidebar-nav__icon')}<span>Cerrar sesión</span>
        </button>
      </div>
    </aside>

    <main class="app-main" id="app-main">${contentHTML}</main>
    <div class="app-sidebar__overlay" id="sidebar-overlay" aria-hidden="true"></div>
  </div>`;
}

export function mountLayout(root) {
  cleanupGlobalListeners();
  const shell = qs('.app-shell', root);
  const toggle = qs('#sidebar-toggle', root);
  const overlay = qs('#sidebar-overlay', root);

  const close = () => {
    shell?.classList.remove('is-sidebar-open');
    overlay?.classList.remove('is-active');
    toggle?.setAttribute('aria-expanded', 'false');
    overlay?.setAttribute('aria-hidden', 'true');
  };
  const toggleSidebar = () => {
    const isOpen = shell?.classList.contains('is-sidebar-open');
    shell?.classList.toggle('is-sidebar-open', !isOpen);
    overlay?.classList.toggle('is-active', !isOpen);
    toggle?.setAttribute('aria-expanded', String(!isOpen));
    overlay?.setAttribute('aria-hidden', String(isOpen));
  };

  toggle?.addEventListener('click', toggleSidebar);
  overlay?.addEventListener('click', close);
  qs('#logout-btn', root)?.addEventListener('click', () => {
    logout();
    navigate('/login', { replace: true });
  });

  const onKeydown = (event) => {
    if (event.key === 'Escape') close();
  };
  const mediaQuery = window.matchMedia('(min-width: 921px)');
  const onResize = (event) => {
    if (event.matches) close();
  };
  document.addEventListener('keydown', onKeydown);
  mediaQuery.addEventListener('change', onResize);
  cleanupGlobalListeners = () => {
    document.removeEventListener('keydown', onKeydown);
    mediaQuery.removeEventListener('change', onResize);
  };
}
