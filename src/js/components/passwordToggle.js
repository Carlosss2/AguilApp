/**
 * Maneja el toggle para mostrar/ocultar la contraseña
 * @param {HTMLInputElement} input - Campo de contraseña
 * @param {HTMLButtonElement} button - Botón toggle
 */
export function initPasswordToggle(input, button) {
  if (!input || !button) return;

  const showIcon = button.querySelector('.login-card__toggle-icon--show');
  const hiddenIcon = button.querySelector('.login-card__toggle-icon--hidden');

  const toggleVisibility = () => {
    const isPassword = input.type === 'password';

    input.type = isPassword ? 'text' : 'password';
    button.setAttribute('aria-pressed', String(isPassword));
    button.setAttribute('aria-label', isPassword ? 'Ocultar contraseña' : 'Mostrar contraseña');

    if (showIcon && hiddenIcon) {
      showIcon.classList.toggle('login-card__toggle-icon--hidden', isPassword);
      hiddenIcon.classList.toggle('login-card__toggle-icon--hidden', !isPassword);
    }
  };

  button.addEventListener('click', toggleVisibility);
}