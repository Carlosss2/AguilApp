/** Panel principal: el contenido cambia por rol, la navegación no. */

import { DAYS, ROLES } from '../core/constants.js';
import * as db from '../core/db.js';
import { h } from '../core/dom.js';
import { formatDate, formatDateLong, todayISO, weekdayIndex } from '../core/utils.js';
import { badge, emptyState, pageHeader, panel, statCard } from '../core/ui.js';
import { icon } from '../components/icons.js';

function quickCard({ route, title, description, iconName, tone = 'primary' }) {
  return `<a class="info-card" href="#${route}">
    <header class="info-card__header">
      <div class="info-card__icon info-card__icon--${tone}">${icon(iconName)}</div>
      <h3 class="info-card__title">${title}</h3>
    </header>
    <p class="info-card__description">${description}</p>
    <footer class="info-card__footer"><span class="info-card__link">Abrir sección →</span></footer>
  </a>`;
}

function hero(user, subtitle) {
  const firstName = user.firstName?.split(' ')[0] ?? 'Usuario';
  return `<section class="home-hero">
    <div class="home-hero__badge" aria-hidden="true">${icon('home', 'home-hero__badge-icon')}</div>
    <div class="home-hero__text">
      <h1 class="home-hero__title">¡Hola, ${h(firstName)}!</h1>
      <p class="home-hero__subtitle">${subtitle} · ${formatDateLong(todayISO())}</p>
    </div>
  </section>`;
}

function studentDashboard(ctx) {
  const student = db.query('students', (item) => item.userId === ctx.user.id)[0];
  const tasks = db.listTasks().filter((task) => student?.subjectIds?.includes(task.subjectId) ?? false);
  const pending = tasks.filter((task) => !task.submissions.some((sub) => sub.studentId === student?.id));
  const events = db.listEvents().filter((event) => event.audience === 'Todos' || event.audience === 'Estudiantes');
  const grades = db.listGrades().filter((grade) => grade.studentId === student?.id);
  const average = grades.length
    ? (grades.reduce((sum, grade) => sum + Number(grade.value || 0), 0) / grades.length).toFixed(1)
    : '—';
  const today = DAYS[weekdayIndex(todayISO())]?.value;
  const todayClasses = db.listSchedules()
    .filter((item) => item.studentId === student?.id && item.day === today)
    .sort((a, b) => a.start.localeCompare(b.start));

  const classList = todayClasses.length
    ? todayClasses.map(
        (item) => `<li class="list__item"><span class="list__time">${item.start}–${item.end}</span>
          <span class="list__main">${item.subject?.name ?? 'Materia'}</span>
          <span class="list__meta">${item.classroom}</span></li>`,
      ).join('')
    : emptyState({ title: 'Sin clases hoy', message: 'Disfruta tu día.', iconName: 'clock' });

  return `${hero(ctx.user, 'Consulta tus materias, horarios, tareas y calificaciones desde un solo lugar.')}
    <section class="stats-grid">
      ${statCard({ label: 'Materias inscritas', value: student?.subjectIds?.length ?? 0, iconName: 'book' })}
      ${statCard({ label: 'Tareas pendientes', value: pending.length, iconName: 'clipboard', tone: 'warning' })}
      ${statCard({ label: 'Próximos eventos', value: events.filter((event) => event.date >= todayISO()).length, iconName: 'calendar', tone: 'info' })}
      ${statCard({ label: 'Promedio general', value: average, iconName: 'chart', tone: 'success' })}
    </section>
    <section class="home-section">
      <h2 class="home-section__title">Accesos rápidos</h2>
      <div class="cards-grid">
        ${quickCard({ route: '/app/materias', title: 'Materias', description: 'Revisa tus materias inscritas y sus profesores.', iconName: 'book' })}
        ${quickCard({ route: '/app/horarios', title: 'Horarios', description: 'Consulta tu horario semanal de clases.', iconName: 'clock', tone: 'success' })}
        ${quickCard({ route: '/app/calendario', title: 'Calendario', description: 'Eventos, exámenes y entregas programadas.', iconName: 'calendar' })}
        ${quickCard({ route: '/app/tareas', title: 'Tareas', description: 'Revisa pendientes y entrega tus trabajos.', iconName: 'clipboard', tone: 'muted' })}
        ${quickCard({ route: '/app/calificaciones', title: 'Calificaciones', description: 'Consulta tus resultados por materia.', iconName: 'chart', tone: 'muted' })}
        ${quickCard({ route: '/app/credencial', title: 'Credencial digital', description: 'Tu identificación institucional.', iconName: 'card', tone: 'muted' })}
      </div>
    </section>
    <div class="dashboard-columns">
      ${panel({ title: `Clases de ${today ?? 'hoy'}`, body: `<ul class="list">${classList}</ul>` })}
      ${panel({
        title: 'Notificaciones recientes',
        body: pending.slice(0, 4).map(
          (task) => `<div class="notification"><div class="notification__dot notification__dot--info"></div>
            <div class="notification__content"><p class="notification__title">${task.title}</p>
            <p class="notification__meta">Entrega: ${formatDate(task.dueDate)}</p></div></div>`,
        ).join('') || emptyState({ title: 'Todo al día', message: 'No tienes tareas pendientes.', iconName: 'check' }),
      })}
    </div>
    <section class="motivation-card" aria-label="Frase motivacional">
      ${icon('award', 'motivation-card__icon')}
      <p class="motivation-card__phrase">La disciplina de hoy es el éxito del mañana</p>
      <span class="motivation-card__brand">AguilApp · CECyTE 40 Las Águilas</span>
    </section>`;
}

function teacherDashboard(ctx) {
  const teacher = db.query('teachers', (item) => item.userId === ctx.user.id)[0];
  const subjects = db.listSubjects().filter((item) => item.teacherId === teacher?.id);
  const tasks = db.listTasks().filter((item) => item.createdBy === ctx.user.id);
  const submissions = db.listTasks()
    .filter((item) => item.createdBy === ctx.user.id)
    .reduce((total, item) => total + item.submissions.length, 0);

  return `${hero(ctx.user, 'Gestiona tus materias, tareas y horarios.')}
    <section class="stats-grid">
      ${statCard({ label: 'Mis materias', value: subjects.length, iconName: 'book' })}
      ${statCard({ label: 'Tareas creadas', value: tasks.length, iconName: 'clipboard', tone: 'info' })}
      ${statCard({ label: 'Entregas recibidas', value: submissions, iconName: 'check', tone: 'success' })}
      ${statCard({ label: 'Eventos activos', value: db.listEvents().length, iconName: 'calendar', tone: 'warning' })}
    </section>
    <section class="home-section">
      <h2 class="home-section__title">Accesos rápidos</h2>
      <div class="cards-grid">
        ${quickCard({ route: '/app/materias', title: 'Mis materias', description: 'Crea y administra tus materias.', iconName: 'book' })}
        ${quickCard({ route: '/app/tareas', title: 'Tareas', description: 'Asigna tareas y revisa entregas.', iconName: 'clipboard', tone: 'success' })}
        ${quickCard({ route: '/app/horarios', title: 'Horarios', description: 'Consulta los horarios de tus materias.', iconName: 'clock' })}
        ${quickCard({ route: '/app/calendario', title: 'Calendario', description: 'Publica eventos para la comunidad.', iconName: 'calendar', tone: 'muted' })}
      </div>
    </section>
    ${panel({
      title: 'Tareas recientes',
      body: tasks.length
        ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Tarea</th><th>Materia</th><th>Entrega</th><th>Estado</th></tr></thead><tbody>
            ${tasks.slice(0, 6).map((task) => `<tr><td>${task.title}</td><td>${task.subject?.name ?? '—'}</td><td>${formatDate(task.dueDate)}</td><td>${badge('Publicada', 'info')}</td></tr>`).join('')}
          </tbody></table></div>`
        : emptyState({ title: 'Aún no hay tareas', message: 'Crea una tarea desde la sección Tareas.', iconName: 'clipboard' }),
    })}`;
}

function adminDashboard(ctx) {
  const students = db.listStudents();
  const teachers = db.listTeachers();
  const recent = students.slice(-5).reverse();

  return `${hero(ctx.user, 'Panel de control de la institución.')}
    <section class="stats-grid">
      ${statCard({ label: 'Estudiantes', value: students.length, iconName: 'users' })}
      ${statCard({ label: 'Profesores', value: teachers.length, iconName: 'user', tone: 'info' })}
      ${statCard({ label: 'Materias', value: db.all('subjects').length, iconName: 'book', tone: 'success' })}
      ${statCard({ label: 'Eventos', value: db.all('events').length, iconName: 'calendar', tone: 'warning' })}
    </section>
    <section class="home-section">
      <h2 class="home-section__title">Accesos rápidos</h2>
      <div class="cards-grid">
        ${quickCard({ route: '/app/estudiantes', title: 'Registrar alumno', description: 'Alta, edición y eliminación de estudiantes.', iconName: 'users' })}
        ${quickCard({ route: '/app/horarios', title: 'Cargar horarios', description: 'Asigna horarios individuales o por grupo.', iconName: 'clock', tone: 'success' })}
        ${quickCard({ route: '/app/calendario', title: 'Agregar evento', description: 'Publica fechas importantes en el calendario.', iconName: 'calendar' })}
        ${quickCard({ route: '/app/materias', title: 'Materias', description: 'Administra el catálogo de materias.', iconName: 'book', tone: 'muted' })}
        ${quickCard({ route: '/app/profesores', title: 'Profesores', description: 'Registra y administra docentes.', iconName: 'user', tone: 'muted' })}
        ${quickCard({ route: '/app/calificaciones', title: 'Calificaciones', description: 'Registra y consulta calificaciones.', iconName: 'chart', tone: 'muted' })}
      </div>
    </section>
    ${pageHeader({ title: 'Actividad reciente', subtitle: 'Últimos estudiantes registrados' })}
    ${panel({
      body: recent.length
        ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Estudiante</th><th>Matrícula</th><th>Grupo</th><th>Alta</th></tr></thead><tbody>
            ${recent.map((student) => `<tr><td>${student.user?.firstName} ${student.user?.lastName}</td><td>${student.matricula}</td><td>${student.grupo}</td><td>${formatDate(student.createdAt?.slice(0, 10))}</td></tr>`).join('')}
          </tbody></table></div>`
        : emptyState({ title: 'Sin registros', message: 'Comienza registrando un estudiante.', iconName: 'users' }),
    })}`;
}

const dashboardView = {
  render(ctx) {
    if (ctx.user.role === ROLES.STUDENT) return studentDashboard(ctx);
    if (ctx.user.role === ROLES.TEACHER) return teacherDashboard(ctx);
    return adminDashboard(ctx);
  },
  mount() {},
};

export default dashboardView;
