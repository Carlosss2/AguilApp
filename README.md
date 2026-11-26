# AguilApp (versión local, sin API)

Aplicación escolar hecha con **HTML + CSS + JavaScript (ES modules)**. Toda la información se guarda en `localStorage`, por lo que no hay servidor ni base de datos externa.

## Cómo ejecutarla

Los módulos ES requieren servirse por HTTP (no funcionan abriendo el archivo con `file://`):

```bash
cd ~/Desktop/AguilApp
python3 -m http.server 8080
```

Luego abre <http://localhost:8080/index.html>.

## Cuentas de demostración

| Rol | Usuario | Contraseña |
| --- | --- | --- |
| Administrador | `admin` | `admin123` |
| Profesor | `profe` | `profe123` |
| Estudiante | `202400123` | `alumno123` |

También puedes usar el correo institucional en lugar del usuario. Las cuentas siguen creadas en `localStorage`; solo se ocultaron de la pantalla de acceso.

> Las contraseñas se guardan en texto plano en el navegador **solo para la demo**. En producción deben almacenarse con hash en un servidor.

## Arquitectura

```
AguilApp/
├── index.html                  # único punto de entrada (SPA por hash)
├── inicio.html                 # redirección a #/login
├── dashboard.html              # redirección a #/app/home
├── perfil.html, credencial.html, horario.html,
├── calendario.html, tareas.html, materias.html,
└── configuracion.html          # redirecciones a sus rutas
└── src/
    ├── assets/images/          # logotipos SVG + captures originales en original/
    ├── css/
    │   ├── base/               # variables, reset, estilos base
    │   ├── layout/             # auth.css y app-shell.css
    │   ├── components/         # header, login-card, footer, ui.css
    │   ├── pages/              # credential.css, calendar.css
    │   ├── theme.css           # paleta institucional CECyTE 40 Las Águilas
    │   └── original/           # CSS del maquetado inicial (referencia, no se carga)
    └── js/
        ├── main.js             # arranque: seed + router
        ├── core/
        │   ├── constants.js    # claves, roles, catálogos
        │   ├── storage.js      # acceso único a localStorage
        │   ├── seed.js         # datos iniciales y reinicio
        │   ├── db.js           # repositorio y consultas enriquecidas
        │   ├── auth.js         # sesión y cambio de contraseña
        │   ├── navigation.js   # navegación por hash
        │   ├── routes.js       # rutas + menú (fuente única de verdad)
        │   ├── router.js       # guardas por rol y renderizado
        │   ├── dom.js          # helpers de DOM
        │   ├── ui.js           # modales, toasts, tablas, formularios
        │   └── utils.js        # fechas, escape, descargas
        ├── components/
        │   ├── layout.js       # ÚNICO navbar/header/sidebar
        │   ├── icons.js
        │   └── passwordToggle.js
        └── views/
            ├── login.js
            ├── dashboard.js
            ├── students.js
            ├── teachers.js
            ├── subjects.js
            ├── schedules.js
            ├── events.js
            ├── tasks.js
            ├── grades.js
            ├── profile.js
            ├── credential.js
            └── settings.js
```

### Navegación consistente

Antes el header y el sidebar estaban copiados en cada HTML, por lo que cada vista mostraba enlaces distintos. Ahora:

- `routes.js` define **una sola vez** cada ruta, sus roles permitidos y si aparece en el menú.
- `components/layout.js` genera el header/sidebar filtrando ese arreglo por el rol en sesión.
- `router.js` aplica la misma lista de roles como guarda: si un usuario escribe una hash prohibida, es redirigido a su panel con un aviso.

### Datos en localStorage

Claves con prefijo `aguilapp:`: `users`, `students`, `teachers`, `subjects`, `schedules`, `events`, `tasks`, `submissions`, `grades`, `session`, `seeded`.

Desde **Ajustes** puedes exportar un respaldo JSON y restablecer los datos de demostración.

## Funcionalidades

- **Inicio de sesión** con validación, sesión persistente, toggle de contraseña y cuentas demo.
- **Administrador**: registrar/editar/eliminar alumnos y profesores, inscribir materias, crear/editar materias, asignar horarios individuales o por grupo, publicar eventos, registrar calificaciones, respaldar/restablecer datos.
- **Profesor**: crear/editar materias propias, crear/editar tareas, ver entregas, consultar horarios, publicar eventos, registrar calificaciones.
- **Estudiante**: ver materias, horario semanal, calendario, tareas y entregas, calificaciones, perfil y credencial digital (girar, imprimir y descargar PNG).
- **Calendario** mensual con navegación entre meses, tipos de evento y audiencia (todos / estudiantes / profesores).
- **Perfil**: edición de datos personales y cambio de contraseña validando la actual.
- Diseño responsive con menú lateral colapsable y estados vacíos/avisos consistentes.
- Identidad visual del maquetado original: fondo oscuro, acento guinda `#7d1136`, plantel *CECyTE 40 Las Águilas*, marca *#Soy CECyTECH* e iconos SVG en el menú; la credencial y el acceso conservan superficies claras para contrastar.
