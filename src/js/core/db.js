/**
 * Repositorio de datos. Es la única capa que conoce la estructura de la
 * "base de datos" guardada en localStorage. Las vistas nunca escriben directo.
 */

import { KEYS } from './constants.js';
import { read, write } from './storage.js';
import { normalizeText, uid } from './utils.js';
import { reseed } from './seed.js';

/* ---------- CRUD genérico ---------- */

export const all = (key) => read(key, []);
export const get = (key, id) => all(key).find((item) => item.id === id) ?? null;
export const query = (key, predicate) => all(key).filter(predicate);

export function insert(key, item) {
  const list = all(key);
  list.push(item);
  write(key, list);
  return item;
}

export function patch(key, id, changes) {
  let updated = null;
  const list = all(key).map((item) => {
    if (item.id !== id) return item;
    updated = { ...item, ...changes };
    return updated;
  });
  if (updated) write(key, list);
  return updated;
}

export function remove(key, id) {
  const list = all(key);
  const next = list.filter((item) => item.id !== id);
  if (next.length !== list.length) write(key, next);
}

/* ---------- Validaciones ---------- */

function assertUniqueUser(email, username, excludeId = null) {
  const taken = all(KEYS.USERS).find(
    (user) =>
      user.id !== excludeId &&
      (normalizeText(user.email) === normalizeText(email) ||
        normalizeText(user.username) === normalizeText(username)),
  );
  if (taken) throw new Error('El correo o el usuario ya están registrados.');
}

function minutes(time = '00:00') {
  const [hours, mins] = String(time).split(':').map(Number);
  return (hours || 0) * 60 + (mins || 0);
}

function assertNoScheduleOverlap(data, excludeId = null) {
  const conflict = query(
    KEYS.SCHEDULES,
    (item) =>
      item.id !== excludeId &&
      item.studentId === data.studentId &&
      item.day === data.day &&
      minutes(data.start) < minutes(item.end) &&
      minutes(data.end) > minutes(item.start),
  );
  if (conflict.length) {
    throw new Error('El alumno ya tiene un horario que se cruza en ese día y hora.');
  }
}

/* ---------- Usuarios, alumnos y profesores ---------- */

export function findUserByIdentifier(identifier) {
  const value = normalizeText(identifier).trim();
  return (
    all(KEYS.USERS).find(
      (user) =>
        normalizeText(user.email) === value || normalizeText(user.username) === value,
    ) ?? null
  );
}

function userFieldsFrom(data, role, password) {
  return {
    role,
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    email: data.email.trim(),
    username: data.username.trim(),
    password,
    phone: data.phone?.trim() ?? '',
    active: data.active !== false,
  };
}

export function createStudent(data) {
  assertUniqueUser(data.email, data.username);
  const matricula = data.matricula.trim();
  if (
    query(KEYS.STUDENTS, (item) => normalizeText(item.matricula) === normalizeText(matricula)).length
  ) {
    throw new Error('La matrícula ya está registrada.');
  }
  const user = insert(KEYS.USERS, {
    id: uid('u'),
    ...userFieldsFrom(data, 'student', data.password),
    createdAt: new Date().toISOString(),
  });
  return insert(KEYS.STUDENTS, {
    id: uid('s'),
    userId: user.id,
    matricula,
    carrera: data.carrera?.trim() ?? '',
    grupo: data.grupo?.trim() ?? '',
    turno: data.turno ?? 'Matutino',
    curp: data.curp?.trim() ?? '',
    direccion: data.direccion?.trim() ?? '',
    vigenciaDesde: data.vigenciaDesde ?? '',
    vigenciaHasta: data.vigenciaHasta ?? '',
    subjectIds: data.subjectIds ?? [],
    createdAt: new Date().toISOString(),
  });
}

export function updateStudent(id, data) {
  const student = get(KEYS.STUDENTS, id);
  if (!student) throw new Error('El alumno ya no existe.');
  assertUniqueUser(data.email, data.username, student.userId);
  const matricula = data.matricula.trim();
  if (
    query(
      KEYS.STUDENTS,
      (item) => item.id !== id && normalizeText(item.matricula) === normalizeText(matricula),
    ).length
  ) {
    throw new Error('La matrícula ya está registrada.');
  }
  patch(KEYS.USERS, student.userId, {
    ...userFieldsFrom(data, 'student', data.password || get(KEYS.USERS, student.userId).password),
  });
  return patch(KEYS.STUDENTS, id, {
    matricula,
    carrera: data.carrera?.trim() ?? '',
    grupo: data.grupo?.trim() ?? '',
    turno: data.turno ?? 'Matutino',
    curp: data.curp?.trim() ?? '',
    direccion: data.direccion?.trim() ?? '',
    vigenciaDesde: data.vigenciaDesde ?? '',
    vigenciaHasta: data.vigenciaHasta ?? '',
    subjectIds: data.subjectIds ?? [],
  });
}

export function deleteStudent(id) {
  const student = get(KEYS.STUDENTS, id);
  if (!student) return;
  remove(KEYS.STUDENTS, id);
  remove(KEYS.USERS, student.userId);
  query(KEYS.SCHEDULES, (item) => item.studentId === id).forEach((item) =>
    remove(KEYS.SCHEDULES, item.id),
  );
  query(KEYS.SUBMISSIONS, (item) => item.studentId === id).forEach((item) =>
    remove(KEYS.SUBMISSIONS, item.id),
  );
  query(KEYS.GRADES, (item) => item.studentId === id).forEach((item) =>
    remove(KEYS.GRADES, item.id),
  );
}

export function createTeacher(data) {
  assertUniqueUser(data.email, data.username);
  const user = insert(KEYS.USERS, {
    id: uid('u'),
    ...userFieldsFrom(data, 'teacher', data.password),
    createdAt: new Date().toISOString(),
  });
  return insert(KEYS.TEACHERS, {
    id: uid('t'),
    userId: user.id,
    departamento: data.departamento?.trim() ?? '',
    createdAt: new Date().toISOString(),
  });
}

export function updateTeacher(id, data) {
  const teacher = get(KEYS.TEACHERS, id);
  if (!teacher) throw new Error('El profesor ya no existe.');
  assertUniqueUser(data.email, data.username, teacher.userId);
  patch(KEYS.USERS, teacher.userId, {
    ...userFieldsFrom(data, 'teacher', data.password || get(KEYS.USERS, teacher.userId).password),
  });
  return patch(KEYS.TEACHERS, id, { departamento: data.departamento?.trim() ?? '' });
}

export function deleteTeacher(id) {
  const teacher = get(KEYS.TEACHERS, id);
  if (!teacher) return;
  if (query(KEYS.SUBJECTS, (item) => item.teacherId === id).length) {
    throw new Error('No se puede eliminar: el profesor tiene materias asignadas.');
  }
  remove(KEYS.TEACHERS, id);
  remove(KEYS.USERS, teacher.userId);
}

/* ---------- Materias ---------- */

export function createSubject(data) {
  const code = data.code.trim();
  if (query(KEYS.SUBJECTS, (item) => normalizeText(item.code) === normalizeText(code)).length) {
    throw new Error('El código de la materia ya existe.');
  }
  return insert(KEYS.SUBJECTS, {
    id: uid('sub'),
    code,
    name: data.name.trim(),
    carrera: data.carrera?.trim() ?? '',
    semester: Number(data.semester) || 1,
    credits: Number(data.credits) || 0,
    teacherId: data.teacherId ?? '',
    color: data.color ?? '#7c162b',
  });
}

export function updateSubject(id, data) {
  const code = data.code.trim();
  if (
    query(
      KEYS.SUBJECTS,
      (item) => item.id !== id && normalizeText(item.code) === normalizeText(code),
    ).length
  ) {
    throw new Error('El código de la materia ya existe.');
  }
  return patch(KEYS.SUBJECTS, id, {
    code,
    name: data.name.trim(),
    carrera: data.carrera?.trim() ?? '',
    semester: Number(data.semester) || 1,
    credits: Number(data.credits) || 0,
    teacherId: data.teacherId ?? '',
    color: data.color ?? '#7c162b',
  });
}

export function deleteSubject(id) {
  remove(KEYS.SUBJECTS, id);
  query(KEYS.SCHEDULES, (item) => item.subjectId === id).forEach((item) =>
    remove(KEYS.SCHEDULES, item.id),
  );
  query(KEYS.TASKS, (item) => item.subjectId === id).forEach((item) => remove(KEYS.TASKS, item.id));
  query(KEYS.GRADES, (item) => item.subjectId === id).forEach((item) =>
    remove(KEYS.GRADES, item.id),
  );
  all(KEYS.STUDENTS).forEach((student) => {
    if (student.subjectIds?.includes(id)) {
      patch(KEYS.STUDENTS, student.id, {
        subjectIds: student.subjectIds.filter((subjectId) => subjectId !== id),
      });
    }
  });
}

/* ---------- Horarios ---------- */

export function createSchedule(data) {
  assertNoScheduleOverlap(data);
  return insert(KEYS.SCHEDULES, {
    id: uid('sch'),
    studentId: data.studentId,
    subjectId: data.subjectId,
    day: data.day,
    start: data.start,
    end: data.end,
    classroom: data.classroom?.trim() ?? '',
  });
}

export function updateSchedule(id, data) {
  assertNoScheduleOverlap(data, id);
  return patch(KEYS.SCHEDULES, id, {
    studentId: data.studentId,
    subjectId: data.subjectId,
    day: data.day,
    start: data.start,
    end: data.end,
    classroom: data.classroom?.trim() ?? '',
  });
}

/* ---------- Calendario, tareas y calificaciones ---------- */

export function createEvent(data) {
  return insert(KEYS.EVENTS, {
    id: uid('ev'),
    title: data.title.trim(),
    date: data.date,
    time: data.time ?? '',
    type: data.type ?? 'Aviso',
    audience: data.audience ?? 'Todos',
    description: data.description?.trim() ?? '',
    createdBy: data.createdBy ?? '',
  });
}

export function createTask(data) {
  return insert(KEYS.TASKS, {
    id: uid('task'),
    subjectId: data.subjectId,
    title: data.title.trim(),
    description: data.description?.trim() ?? '',
    dueDate: data.dueDate,
    dueTime: data.dueTime || '23:59',
    priority: data.priority ?? 'Normal',
    createdBy: data.createdBy ?? '',
    createdAt: new Date().toISOString(),
  });
}

export function submitTask(taskId, studentId, comment = '') {
  const existing = query(
    KEYS.SUBMISSIONS,
    (item) => item.taskId === taskId && item.studentId === studentId,
  )[0];
  if (existing) return patch(KEYS.SUBMISSIONS, existing.id, { comment, submittedAt: new Date().toISOString() });
  return insert(KEYS.SUBMISSIONS, {
    id: uid('sub'),
    taskId,
    studentId,
    comment,
    submittedAt: new Date().toISOString(),
  });
}

export function saveGrade(data) {
  if (data.id) return patch(KEYS.GRADES, data.id, { ...data, updatedAt: new Date().toISOString() });
  return insert(KEYS.GRADES, {
    id: uid('g'),
    studentId: data.studentId,
    subjectId: data.subjectId,
    taskId: data.taskId ?? '',
    value: Number(data.value),
    comment: data.comment?.trim() ?? '',
    createdAt: new Date().toISOString(),
  });
}

/* ---------- Consultas enriquecidas (para las vistas) ---------- */

export const studentById = (id) => {
  const student = get(KEYS.STUDENTS, id);
  return student ? { ...student, user: get(KEYS.USERS, student.userId) } : null;
};

export const teacherById = (id) => {
  const teacher = get(KEYS.TEACHERS, id);
  return teacher ? { ...teacher, user: get(KEYS.USERS, teacher.userId) } : null;
};

export const listStudents = () => all(KEYS.STUDENTS).map((item) => studentById(item.id));
export const listTeachers = () => all(KEYS.TEACHERS).map((item) => teacherById(item.id));

export const listSubjects = () =>
  all(KEYS.SUBJECTS).map((subject) => ({ ...subject, teacher: teacherById(subject.teacherId) }));

export const listSchedules = () =>
  all(KEYS.SCHEDULES).map((item) => ({
    ...item,
    student: studentById(item.studentId),
    subject: get(KEYS.SUBJECTS, item.subjectId),
  }));

export const listTasks = () =>
  all(KEYS.TASKS).map((item) => ({
    ...item,
    subject: get(KEYS.SUBJECTS, item.subjectId),
    submissions: query(KEYS.SUBMISSIONS, (submission) => submission.taskId === item.id),
  }));

export const listGrades = () =>
  all(KEYS.GRADES).map((item) => ({
    ...item,
    student: studentById(item.studentId),
    subject: get(KEYS.SUBJECTS, item.subjectId),
    task: get(KEYS.TASKS, item.taskId),
  }));

export const listEvents = () =>
  all(KEYS.EVENTS).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

export function resetDemoData() {
  reseed();
}
