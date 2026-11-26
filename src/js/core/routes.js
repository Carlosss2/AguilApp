/**
 * Fuente única de verdad de rutas y menú. La barra de navegación se genera
 * desde aquí, por lo que un link nunca puede mostrar una vista prohibida.
 */

import { HOME_ROUTES, ROLES } from './constants.js';
import loginView from '../views/login.js';
import dashboardView from '../views/dashboard.js';
import profileView from '../views/profile.js';
import subjectsView from '../views/subjects.js';
import schedulesView from '../views/schedules.js';
import eventsView from '../views/events.js';
import tasksView from '../views/tasks.js';
import gradesView from '../views/grades.js';
import credentialView from '../views/credential.js';
import studentsView from '../views/students.js';
import teachersView from '../views/teachers.js';
import settingsView from '../views/settings.js';

const ALL_ROLES = [ROLES.ADMIN, ROLES.TEACHER, ROLES.STUDENT];

export const routes = [
  { path: '/login', title: 'Inicio de Sesión', roles: ['guest'], layout: 'auth', view: loginView },
  { path: '/app/home', title: 'Panel', roles: ALL_ROLES, nav: { label: 'Home', icon: 'home' }, view: dashboardView },
  { path: '/app/estudiantes', title: 'Estudiantes', roles: [ROLES.ADMIN], nav: { label: 'Estudiantes', icon: 'users' }, view: studentsView },
  { path: '/app/profesores', title: 'Profesores', roles: [ROLES.ADMIN], nav: { label: 'Profesores', icon: 'user' }, view: teachersView },
  { path: '/app/perfil', title: 'Mi perfil', roles: ALL_ROLES, nav: { label: 'Mi perfil', icon: 'user' }, view: profileView },
  { path: '/app/materias', title: 'Materias', roles: ALL_ROLES, nav: { label: 'Materias', icon: 'book' }, view: subjectsView },
  { path: '/app/horarios', title: 'Horarios', roles: ALL_ROLES, nav: { label: 'Horarios', icon: 'clock' }, view: schedulesView },
  { path: '/app/calendario', title: 'Calendario', roles: ALL_ROLES, nav: { label: 'Calendario', icon: 'calendar' }, view: eventsView },
  { path: '/app/tareas', title: 'Tareas', roles: ALL_ROLES, nav: { label: 'Tareas', icon: 'clipboard' }, view: tasksView },
  { path: '/app/calificaciones', title: 'Calificaciones', roles: ALL_ROLES, nav: { label: 'Calificaciones', icon: 'chart' }, view: gradesView },
  { path: '/app/credencial', title: 'Credencial digital', roles: [ROLES.STUDENT], nav: { label: 'Credencial digital', icon: 'card' }, view: credentialView },
  { path: '/app/ajustes', title: 'Ajustes', roles: ALL_ROLES, nav: { label: 'Ajustes', icon: 'settings' }, view: settingsView },
];

const NAV_ORDER = {
  [ROLES.STUDENT]: [
    '/app/home', '/app/perfil', '/app/materias', '/app/horarios', '/app/calendario',
    '/app/tareas', '/app/calificaciones', '/app/credencial', '/app/ajustes',
  ],
  [ROLES.TEACHER]: [
    '/app/home', '/app/perfil', '/app/materias', '/app/tareas', '/app/horarios',
    '/app/calendario', '/app/calificaciones', '/app/ajustes',
  ],
  [ROLES.ADMIN]: [
    '/app/home', '/app/estudiantes', '/app/profesores', '/app/materias', '/app/horarios',
    '/app/calendario', '/app/tareas', '/app/calificaciones', '/app/perfil', '/app/ajustes',
  ],
};

export function findRoute(path) {
  return routes.find((route) => route.path === path) ?? null;
}

export function getNavItems(role) {
  const order = NAV_ORDER[role] ?? [];
  return order
    .map((path) => findRoute(path))
    .filter((route) => route?.nav && route.roles.includes(role))
    .map((route) => ({ ...route.nav, path: route.path }));
}

export function homeRouteFor(role) {
  return HOME_ROUTES[role] ?? '/login';
}
