/** Datos iniciales de demostración (solo se cargan la primera vez). */

import { KEYS } from './constants.js';
import { read, write } from './storage.js';
import { dateOffset } from './utils.js';

function seedData() {
  const createdAt = new Date().toISOString();

  const users = [
    {
      id: 'u-admin', role: 'admin', firstName: 'María', lastName: 'González',
      email: 'admin@aguilapp.edu.mx', username: 'admin', password: 'admin123',
      phone: '55 0000 0001', active: true, createdAt,
    },
    {
      id: 'u-teacher-1', role: 'teacher', firstName: 'Ana', lastName: 'López',
      email: 'profe@aguilapp.edu.mx', username: 'profe', password: 'profe123',
      phone: '55 0000 0002', active: true, createdAt,
    },
    {
      id: 'u-student-1', role: 'student', firstName: 'Khaled Arizay', lastName: 'Vleeschower López',
      email: 'khaled.vleeschower@aguilapp.edu.mx', username: '202400123', password: 'alumno123',
      phone: '55 9876 5432', active: true, createdAt,
    },
  ];

  const students = [
    {
      id: 's-1', userId: 'u-student-1', matricula: 'ES-2024-00123',
      carrera: 'Ing. en Sistemas', grupo: '3° A', turno: 'Matutino',
      curp: 'PEGJ010101MDFCRR01', direccion: 'Av. Institucional #123, Col. Centro, C.P. 00000',
      vigenciaDesde: '2024-08-01', vigenciaHasta: '2027-07-31',
      subjectIds: ['sub-1', 'sub-2', 'sub-3'], createdAt,
    },
  ];

  const teachers = [
    { id: 't-1', userId: 'u-teacher-1', departamento: 'Sistemas y Computación', createdAt },
  ];

  const subjects = [
    { id: 'sub-1', code: 'IS-301', name: 'Programación Web', carrera: 'Ing. en Sistemas', semester: 3, credits: 6, teacherId: 't-1', color: '#c4577b' },
    { id: 'sub-2', code: 'IS-302', name: 'Bases de Datos', carrera: 'Ing. en Sistemas', semester: 3, credits: 5, teacherId: 't-1', color: '#2b6cb0' },
    { id: 'sub-3', code: 'IS-303', name: 'Matemáticas Discretas', carrera: 'Ing. en Sistemas', semester: 3, credits: 4, teacherId: 't-1', color: '#2fb36b' },
  ];

  const schedules = [
    { id: 'sch-1', studentId: 's-1', subjectId: 'sub-1', day: 'Lunes', start: '08:00', end: '10:00', classroom: 'A-203' },
    { id: 'sch-2', studentId: 's-1', subjectId: 'sub-2', day: 'Lunes', start: '11:00', end: '13:00', classroom: 'B-104' },
    { id: 'sch-3', studentId: 's-1', subjectId: 'sub-3', day: 'Martes', start: '08:00', end: '10:00', classroom: 'A-110' },
    { id: 'sch-4', studentId: 's-1', subjectId: 'sub-1', day: 'Miércoles', start: '09:00', end: '11:00', classroom: 'A-203' },
    { id: 'sch-5', studentId: 's-1', subjectId: 'sub-2', day: 'Jueves', start: '12:00', end: '14:00', classroom: 'B-104' },
    { id: 'sch-6', studentId: 's-1', subjectId: 'sub-3', day: 'Viernes', start: '10:00', end: '12:00', classroom: 'A-110' },
  ];

  const events = [
    { id: 'ev-1', title: 'Examen parcial de Programación Web', date: dateOffset(3), time: '10:00', type: 'Examen', audience: 'Todos', description: 'Evaluación de unidades 1 y 2.', createdBy: 'u-admin' },
    { id: 'ev-2', title: 'Entrega de proyecto de Bases de Datos', date: dateOffset(7), time: '18:00', type: 'Entrega', audience: 'Estudiantes', description: 'Entrega del diseño normalizado.', createdBy: 'u-admin' },
    { id: 'ev-3', title: 'Reunión departamental', date: dateOffset(5), time: '16:00', type: 'Reunión', audience: 'Profesores', description: 'Planeación del siguiente periodo.', createdBy: 'u-admin' },
  ];

  const tasks = [
    { id: 'task-1', subjectId: 'sub-1', title: 'Maquetación con CSS Grid', description: 'Crear una página responsive usando CSS Grid y variables.', dueDate: dateOffset(4), dueTime: '23:59', priority: 'Alta', createdBy: 'u-teacher-1', createdAt },
    { id: 'task-2', subjectId: 'sub-2', title: 'Consultas JOIN', description: 'Resolver 10 consultas con INNER y LEFT JOIN.', dueDate: dateOffset(9), dueTime: '23:59', priority: 'Normal', createdBy: 'u-teacher-1', createdAt },
    { id: 'task-3', subjectId: 'sub-3', title: 'Ejercicios de lógica proposicional', description: 'Completar la hoja de ejercicios 4.', dueDate: dateOffset(-2), dueTime: '23:59', priority: 'Urgente', createdBy: 'u-teacher-1', createdAt },
  ];

  const submissions = [];

  const grades = [
    { id: 'g-1', studentId: 's-1', subjectId: 'sub-1', taskId: 'task-1', value: 92, comment: 'Buen trabajo', createdAt },
    { id: 'g-2', studentId: 's-1', subjectId: 'sub-2', taskId: 'task-2', value: 85, comment: '', createdAt },
    { id: 'g-3', studentId: 's-1', subjectId: 'sub-3', taskId: '', value: 78, comment: 'Repasar proposiciones', createdAt },
  ];

  return { users, students, teachers, subjects, schedules, events, tasks, submissions, grades };
}

/** Carga los datos de demostración únicamente si no existen datos previos. */
export function seedIfEmpty() {
  if (read(KEYS.SEEDED, false)) return false;
  const data = seedData();
  Object.entries(data).forEach(([key, value]) => write(key, value));
  write(KEYS.SEEDED, true);
  return true;
}

/** Borra todo y vuelve a cargar el estado inicial. */
export function reseed() {
  const data = seedData();
  Object.entries(data).forEach(([key, value]) => write(key, value));
  write(KEYS.SEEDED, true);
}
