/** Navegación por hash: evita recargas y mantiene una única barra de navegación. */

export function navigate(path, { replace = false } = {}) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const target = `#${normalized}`;
  if (location.hash === target) {
    window.dispatchEvent(new CustomEvent('aguilapp:navigate'));
  } else if (replace) {
    location.replace(target);
  } else {
    location.hash = normalized;
  }
}

export function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/login';
  const [pathname, queryString] = raw.split('?');
  return {
    path: pathname.startsWith('/') ? pathname : `/${pathname}`,
    params: new URLSearchParams(queryString ?? ''),
  };
}
