import {
  boolean, customType, index, integer, jsonb, pgEnum, pgTable, text, timestamp, unique, uuid, varchar,
} from 'drizzle-orm/pg-core';
import { ESTADOS } from '../dominio/instrumentos/instrumento.js';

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

export const estadoInstrumento = pgEnum('estado_instrumento', ESTADOS);
export const tipoPregunta = pgEnum('tipo_pregunta', ['OpcionMultiple', 'PorRangos', 'Abierta']);

export const instrumento = pgTable(
  'instrumento',
  {
    id: uuid().primaryKey(),
    duenoId: uuid('dueno_id').notNull().references(() => investigador.id),
    titulo: varchar().notNull(),
    descripcion: text(),
    instrucciones: text(),
    constructo: text(),
    poblacionObjetivo: text('poblacion_objetivo'),
    usoPrevisto: text('uso_previsto'),
    limitaciones: text(),
    estado: estadoInstrumento().notNull(),
    fechaCreacion: momento('fecha_creacion').notNull(),
  },
  (t) => [index().on(t.duenoId)],
);

export const pregunta = pgTable(
  'pregunta',
  {
    id: uuid().primaryKey(),
    instrumentoId: uuid('instrumento_id').notNull().references(() => instrumento.id, { onDelete: 'cascade' }),
    tipo: tipoPregunta().notNull(),
    enunciado: text().notNull(),
    obligatoria: boolean().notNull(),
    posicion: integer().notNull(),
  },
  // En la migración, esta restricción se comprueba al final de la transacción para poder reordenar.
  (t) => [unique().on(t.instrumentoId, t.posicion)],
);

export const opcion = pgTable(
  'opcion',
  {
    id: uuid().primaryKey(),
    preguntaId: uuid('pregunta_id').notNull().references(() => pregunta.id, { onDelete: 'cascade' }),
    texto: varchar().notNull(),
    valor: integer().notNull(),
    posicion: integer().notNull(),
  },
  (t) => [unique().on(t.preguntaId, t.valor)],
);

export interface Intervalo {
  inferior: number | null;
  superior: number | null;
}

/** Intervalo con ambos límites incluidos; un límite vacío es un extremo abierto. */
const numrange = customType<{ data: Intervalo; driverData: string }>({
  dataType: () => 'numrange',
  toDriver: ({ inferior, superior }) => `[${inferior ?? ''},${superior ?? ''}]`,
  fromDriver: (valor) => {
    const [inferior, superior] = valor.slice(1, -1).split(',').map((limite) => (limite ? Number(limite) : null));
    return { inferior: inferior!, superior: superior! };
  },
});

/** La migración agrega la restricción EXCLUDE que impide los traslapes (RN-08). */
export const rango = pgTable('rango', {
  id: uuid().primaryKey(),
  preguntaId: uuid('pregunta_id').notNull().references(() => pregunta.id, { onDelete: 'cascade' }),
  etiqueta: varchar().notNull(),
  intervalo: numrange().notNull(),
});

/**
 * Registro de eventos (F5). La migración agrega un disparador que impide editarlo o borrarlo.
 * No referencia al instrumento porque debe conservarse cuando este se descarta (RN-38).
 */
export const evento = pgTable(
  'evento',
  {
    id: uuid().primaryKey(),
    instrumentoId: uuid('instrumento_id').notNull(),
    tipo: varchar().notNull(),
    actorId: uuid('actor_id').notNull().references(() => investigador.id),
    fecha: momento('fecha').notNull(),
    datos: jsonb().$type<Record<string, string>>().notNull(),
  },
  (t) => [index().on(t.instrumentoId, t.fecha)],
);
