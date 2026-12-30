import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import type { Base } from './base.module.js';

/** Aplica las migraciones pendientes. Se ejecuta al arrancar el servicio. */
export const migrar = (base: Base) =>
  migrate(base, { migrationsFolder: fileURLToPath(new URL('../../migraciones', import.meta.url)) });
