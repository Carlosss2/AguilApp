/** Credencial digital del estudiante con datos reales del localStorage. */

import * as db from '../core/db.js';
import { h, qs } from '../core/dom.js';
import { emptyState, pageHeader, toast } from '../core/ui.js';
import { downloadBlob, formatDate, qrCells } from '../core/utils.js';

function finder(x, y) {
  return `<rect x="${x}" y="${y}" width="7" height="7" rx="1" fill="#1f2328"/>
    <rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="0.5" fill="#fff"/>
    <rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="0.3" fill="#1f2328"/>`;
}

function qrSVG(seed) {
  const cells = qrCells(seed)
    .map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1" fill="#1f2328"/>`)
    .join('');
  return `<svg class="cred-qr__svg" viewBox="0 0 25 25" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="25" height="25" fill="#fff"/>
    ${finder(0, 0)}${finder(18, 0)}${finder(0, 18)}
    <rect x="16" y="16" width="5" height="5" rx="0.5" fill="#1f2328"/>
    <rect x="17" y="17" width="3" height="3" rx="0.5" fill="#fff"/>
    <rect x="18" y="18" width="1" height="1" fill="#1f2328"/>
    ${cells}
  </svg>`;
}

function field(label, value, full = false) {
  return `<div class="cred-field ${full ? 'cred-field--full' : ''}">
    <span class="cred-field__label">${h(label)}</span>
    <span class="cred-field__value">${h(value || '—')}</span>
  </div>`;
}

function downloadPNG(student, user) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 750;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1200, 750);
  ctx.fillStyle = '#7c162b';
  ctx.fillRect(0, 0, 1200, 140);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText('AguilApp', 56, 88);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('CREDENCIAL ESTUDIANTIL', 780, 86);

  ctx.fillStyle = '#1f2328';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText(`${user.lastName.toUpperCase()}`, 56, 250);
  ctx.fillText(`${user.firstName}`, 56, 305);
  ctx.font = '26px system-ui, sans-serif';
  const data = [
    ['Matrícula', student.matricula],
    ['Carrera', student.carrera],
    ['Grupo / Turno', `${student.grupo} — ${student.turno}`],
    ['Vigencia', `${student.vigenciaDesde} a ${student.vigenciaHasta}`],
    ['CURP', student.curp],
  ];
  data.forEach(([label, value], index) => {
    const y = 395 + index * 52;
    ctx.fillStyle = '#6b6f76';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(label.toUpperCase(), 56, y);
    ctx.fillStyle = '#1f2328';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(String(value || '—'), 300, y);
  });
  ctx.strokeStyle = '#e6e8eb';
  ctx.strokeRect(24, 24, 1152, 702);
  canvas.toBlob((blob) => {
    if (blob) downloadBlob(`credencial-${student.matricula}.png`, blob);
    else toast('No se pudo generar la imagen.', 'error');
  }, 'image/png');
}

const credentialView = {
  render(ctx) {
    const student = db.query('students', (item) => item.userId === ctx.user.id)[0];
    if (!student) {
      return `${pageHeader({ title: 'Credencial digital', subtitle: 'Identificación institucional.' })}
        ${emptyState({
          title: 'Credencial no disponible',
          message: 'Tu usuario no está vinculado a un expediente de estudiante.',
          iconName: 'card',
        })}`;
    }
    const user = ctx.user;
    const fullName = `${user.firstName} ${user.lastName}`;

    return `${pageHeader({ title: 'Mi Credencial Digital', subtitle: 'Identificación institucional oficial — válida dentro de AguilApp' })}
      <div class="cred-stage"><div class="cred-card" id="credCard">
        <article class="cred-face cred-face--front">
          <div class="cred-face__guilloche" aria-hidden="true"></div>
          <header class="cred-face__banner">
            <div class="cred-face__brand">
              <img class="cred-face__logo" src="./src/assets/images/aguilapp-logo-white.svg" alt="AguilApp" width="34" height="34">
              <span class="cred-face__brand-name">AguilApp</span>
            </div>
            <div class="cred-face__banner-right">
              <span class="cred-face__inst">Institución Educativa</span>
              <span class="cred-face__type">Credencial Estudiantil</span>
            </div>
          </header>
          <div class="cred-face__body">
            <div class="cred-photo">
              <div class="cred-photo__avatar">${h(`${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`.toUpperCase())}</div>
              <span class="cred-photo__text">Foto</span>
            </div>
            <div class="cred-data">
              <div class="cred-data__names">
                <span class="cred-data__last">${h(user.lastName.toUpperCase())}</span>
                <span class="cred-data__first">${h(user.firstName)}</span>
              </div>
              <div class="cred-data__grid">
                ${field('Matrícula', student.matricula)}
                ${field('Carrera', student.carrera)}
                ${field('Grupo / Turno', `${student.grupo} — ${student.turno}`)}
                ${field('Vigencia', `${formatDate(student.vigenciaDesde)} — ${formatDate(student.vigenciaHasta)}`)}
                ${field('CURP', student.curp, true)}
              </div>
            </div>
          </div>
          <footer class="cred-face__foot">
            <div class="cred-sign"><div class="cred-sign__line"></div><span class="cred-sign__label">Firma del titular</span></div>
            <div class="cred-seal"><div class="cred-seal__ring"><img class="cred-seal__logo" src="./src/assets/images/aguilapp-logo.svg" alt="" width="26" height="26"></div><span class="cred-seal__label">Sello institucional</span></div>
          </footer>
        </article>

        <article class="cred-face cred-face--back">
          <div class="cred-face__guilloche cred-face__guilloche--back" aria-hidden="true"></div>
          <div class="cred-magstripe" aria-hidden="true"></div>
          <div class="cred-face__back-body">
            <div class="cred-back-data">
              ${field('Nombre', fullName, true)}
              ${field('Dirección institucional', 'Av. Institucional #123, Col. Centro, C.P. 00000', true)}
              <div class="cred-back-row">
                ${field('Teléfono', user.phone, false)}
                ${field('Correo institucional', user.email, false)}
              </div>
              ${field('Observaciones', 'Credencial personal e intransferible. Debe presentarse junto con una identificación oficial cuando sea requerida.', true)}
            </div>
            <div class="cred-qr">${qrSVG(student.matricula)}<span class="cred-qr__label">Verificación QR</span></div>
          </div>
          <footer class="cred-face__back-foot">
            <span class="cred-face__legal">Válida únicamente a través de AguilApp</span>
            <span class="cred-face__id">ID · AG-${student.matricula}</span>
          </footer>
        </article>
      </div></div>

      <div class="cred-actions">
        <button class="cred-btn cred-btn--primary" type="button" id="flipBtn" aria-pressed="false"><span id="flipBtnLabel">Ver reverso</span></button>
        <button class="cred-btn" type="button" id="printBtn"><span>Imprimir</span></button>
        <button class="cred-btn" type="button" id="downloadBtn"><span>Descargar PNG</span></button>
      </div>`;
  },

  mount(root, ctx) {
    const student = db.query('students', (item) => item.userId === ctx.user.id)[0];
    if (!student) return;

    const card = qs('#credCard', root);
    const flipBtn = qs('#flipBtn', root);
    const flipLabel = qs('#flipBtnLabel', root);
    flipBtn?.addEventListener('click', () => {
      const flipped = card.classList.toggle('is-flipped');
      flipBtn.setAttribute('aria-pressed', String(flipped));
      flipLabel.textContent = flipped ? 'Ver anverso' : 'Ver reverso';
    });
    qs('#printBtn', root)?.addEventListener('click', () => window.print());
    qs('#downloadBtn', root)?.addEventListener('click', () => downloadPNG(student, ctx.user));
  },
};

export default credentialView;
