/** Vista de acceso. Cualquier rol entra por el mismo formulario. */

import { HOME_ROUTES, PLANTEL_NAME } from '../core/constants.js';
import { login } from '../core/auth.js';
import { navigate } from '../core/navigation.js';
import { h, qs } from '../core/dom.js';
import { toast } from '../core/ui.js';
import { initPasswordToggle } from '../components/passwordToggle.js';

const loginView = {
  render() {
    return `<div class="auth-layout">
      <header class="header">
        <a class="header__brand" href="#/login" aria-label="AguilApp - Ir al inicio">
          <img class="header__logo" src="./src/assets/images/aguilapp-logo.svg" alt="Logotipo AguilApp" width="38" height="38">
          <span class="header__title">AguilApp</span>
          <span class="header__campus">${h(PLANTEL_NAME)}</span>
        </a>
      </header>

      <main class="auth-layout__main">
        <section class="login-card" aria-labelledby="login-card-title">
          <div class="login-card__banner">
            <h1 class="login-card__title" id="login-card-title">Inicio de Sesión</h1>
            <div class="login-card__badge" aria-hidden="true">
              <img class="login-card__badge-logo" src="./src/assets/images/aguilapp-logo-white.svg" alt="" width="40" height="40">
            </div>
          </div>

          <div class="login-card__body">
            <p class="login-error" id="login-error" role="alert" hidden></p>
            <form class="login-card__form" id="login-form" novalidate>
              <div class="login-card__field">
                <label class="login-card__label" for="username">Usuario o Correo Institucional</label>
                <input class="login-card__input" id="username" name="username" type="text"
                  autocomplete="username" spellcheck="false" required>
              </div>

              <div class="login-card__field">
                <label class="login-card__label" for="password">Contraseña</label>
                <div class="login-card__input-wrapper">
                  <input class="login-card__input login-card__input--with-icon" id="password" name="password"
                    type="password" autocomplete="current-password" required>
                  <button class="login-card__toggle" type="button" id="password-toggle"
                    aria-label="Mostrar contraseña" aria-pressed="false">
                    <svg class="login-card__toggle-icon login-card__toggle-icon--show" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M2.25 12S5.25 5.25 12 5.25 21.75 12 21.75 12 18.75 18.75 12 18.75 2.25 12 2.25 12Z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    <svg class="login-card__toggle-icon login-card__toggle-icon--hidden" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M3 3L21 21"></path>
                      <path d="M10.584 10.587a2 2 0 0 0 2.828 2.83"></path>
                      <path d="M9.363 5.365A9.466 9.466 0 0 1 12 5.25c6.75 0 9.75 6.75 9.75 6.75a16.59 16.59 0 0 1-2.6 3.744M6.34 6.344A16.489 16.489 0 0 0 2.25 12s2.25 6.75 9.75 6.75a9.446 9.446 0 0 0 4.642-1.155"></path>
                    </svg>
                  </button>
                </div>
                <button class="login-card__recovery" type="button" id="recovery-btn">¿Olvidé mi contraseña?</button>
              </div>

              <button class="login-card__submit" type="submit">Iniciar Sesión</button>
            </form>
          </div>
        </section>
      </main>

      <footer class="footer">
        <p class="footer__text">© 2024 AguilApp / Derechos Reservados.</p>
        <p class="footer__help">¿Necesitas ayuda? <a class="footer__link" href="#/login">Contacto Soporte</a></p>
      </footer>
    </div>`;
  },

  mount(root) {
    const form = qs('#login-form', root);
    const errorBox = qs('#login-error', root);
    initPasswordToggle(qs('#password', root), qs('#password-toggle', root));

    qs('#recovery-btn', root)?.addEventListener('click', () =>
      toast('Esta demo no envía correos. Pide al administrador que restablezca tu contraseña desde el panel.', 'info', 6000),
    );

    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      errorBox.hidden = true;
      if (!form.reportValidity()) return;
      const identifier = qs('#username', form).value.trim();
      const password = qs('#password', form).value;
      try {
        const user = login(identifier, password);
        toast(`Bienvenido(a), ${user.firstName}.`, 'success');
        navigate(HOME_ROUTES[user.role] ?? '/app/home', { replace: true });
      } catch (error) {
        errorBox.textContent = error.message;
        errorBox.hidden = false;
      }
    });
  },
};

export default loginView;
