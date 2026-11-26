/** Constantes compartidas por toda la aplicación. */

export const STORAGE_PREFIX = 'aguilapp:';

export const PLANTEL_NAME = 'CECyTE 40 Las Águilas';

export const KEYS = {
  USERS: 'users',
  STUDENTS: 'students',
  TEACHERS: 'teachers',
  SUBJECTS: 'subjects',
  SCHEDULES: 'schedules',
  EVENTS: 'events',
  TASKS: 'tasks',
  SUBMISSIONS: 'submissions',
  GRADES: 'grades',
  SESSION: 'session',
  SEEDED: 'seeded',
};

export const ROLES = {
  ADMIN: 'admin',
  TEACHER: 'teacher',
  STUDENT: 'student',
};

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Administrador',
  [ROLES.TEACHER]: 'Profesor',
  [ROLES.STUDENT]: 'Estudiante',
};

export const DAYS = [
  { value: 'Lunes', label: 'Lunes' },
  { value: 'Martes', label: 'Martes' },
  { value: 'Miércoles', label: 'Miércoles' },
  { value: 'Jueves', label: 'Jueves' },
  { value: 'Viernes', label: 'Viernes' },
  { value: 'Sábado', label: 'Sábado' },
];

export const SHIFTS = ['Matutino', 'Vespertino'];

export const EVENT_TYPES = ['Examen', 'Entrega', 'Reunión', 'Actividad', 'Aviso'];

export const EVENT_AUDIENCES = [
  { value: 'Todos', label: 'Todos' },
  { value: 'Estudiantes', label: 'Estudiantes' },
  { value: 'Profesores', label: 'Profesores' },
];

export const TASK_PRIORITIES = ['Normal', 'Alta', 'Urgente'];

export const SUBJECT_COLORS = ['#c4577b', '#5aa0e6', '#48c78e', '#e0a03a', '#a78bfa', '#2dd4bf'];

export const HOME_ROUTES = {
  [ROLES.ADMIN]: '/app/home',
  [ROLES.TEACHER]: '/app/home',
  [ROLES.STUDENT]: '/app/home',
};

export const DEMO_ACCOUNTS = [
  { role: ROLES.ADMIN, username: 'admin', password: 'admin123', label: 'Administrador' },
  { role: ROLES.TEACHER, username: 'profe', password: 'profe123', label: 'Profesor' },
  { role: ROLES.STUDENT, username: '202400123', password: 'alumno123', label: 'Estudiante' },
];
