import { boolean, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

const momento = (nombre: string) => timestamp(nombre, { withTimezone: true });

export const investigador = pgTable('investigador', {
  id: uuid().primaryKey(),
  correo: varchar().notNull().unique(),
  nombre: varchar().notNull(),
  institucion: varchar(),
  contrasenaHash: varchar('contrasena_hash').notNull(),
  estaVerificado: boolean('esta_verificado').notNull(),
  enlaceVerificacionHash: varchar('enlace_verificacion_hash'),
  enlaceVerificacionExpiraEn: momento('enlace_verificacion_expira_en'),
  enlaceRecuperacionHash: varchar('enlace_recuperacion_hash'),
  enlaceRecuperacionExpiraEn: momento('enlace_recuperacion_expira_en'),
});
