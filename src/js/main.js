/** Punto de entrada de la aplicación. */

import { seedIfEmpty } from './core/seed.js';
import { startRouter } from './core/router.js';

seedIfEmpty();
startRouter();
