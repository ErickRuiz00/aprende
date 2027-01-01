import { and, asc, count, desc, eq, inArray, max, notInArray } from 'drizzle-orm';
import type { Cambio, RepositorioDeInstrumentos, ResumenDeInstrumento } from '../../aplicacion/instrumentos/puertos.js';
import type { Evento } from '../../dominio/instrumentos/evento.js';
import type { Instrumento } from '../../dominio/instrumentos/instrumento.js';
import type { Pregunta } from '../../dominio/instrumentos/pregunta.js';
import type { Base } from '../base.module.js';
import * as tablas from '../esquema.js';

type Conexion = Pick<Base, 'select' | 'insert' | 'update' | 'delete'>;

export class InstrumentosPostgres implements RepositorioDeInstrumentos {
  constructor(private readonly base: Base) {}

  crear({ preguntas, ...datos }: Instrumento, evento: Evento): Promise<void> {
    return this.base.transaction(async (tx) => {
      await tx.insert(tablas.instrumento).values(datos);
      await guardarPreguntas(tx, datos.id, [], preguntas);
      await tx.insert(tablas.evento).values(evento);
    });
  }

  async listarDe(duenoId: string): Promise<ResumenDeInstrumento[]> {
    const { instrumento, pregunta, evento } = tablas;
    const totales = this.base
      .select({ id: pregunta.instrumentoId, total: count().as('total') })
      .from(pregunta).groupBy(pregunta.instrumentoId).as('totales');
    const ultimos = this.base
      .select({ id: evento.instrumentoId, fecha: max(evento.fecha).as('ultima') })
      .from(evento).groupBy(evento.instrumentoId).as('ultimos');
    const filas = await this.base
      .select({ id: instrumento.id, titulo: instrumento.titulo, estado: instrumento.estado, total: totales.total, fecha: ultimos.fecha })
      .from(instrumento)
      .leftJoin(totales, eq(totales.id, instrumento.id))
      .innerJoin(ultimos, eq(ultimos.id, instrumento.id))
      .where(eq(instrumento.duenoId, duenoId))
      .orderBy(desc(ultimos.fecha));
    return filas.map(({ total, fecha, ...resto }) => ({ ...resto, totalPreguntas: total ?? 0, fechaEdicion: fecha! }));
  }

  async buscar(id: string): Promise<Instrumento | undefined> {
    const [fila] = await this.base.select().from(tablas.instrumento).where(eq(tablas.instrumento.id, id));
    return fila && { ...fila, preguntas: await leerPreguntas(this.base, id) };
  }

  modificar(id: string, cambio: (actual: Instrumento) => Cambio | undefined): Promise<boolean> {
    return this.base.transaction(async (tx) => {
      const [fila] = await tx.select().from(tablas.instrumento).where(eq(tablas.instrumento.id, id)).for('update');
      if (!fila) return false;
      const actual: Instrumento = { ...fila, preguntas: await leerPreguntas(tx, id) };
      const resultado = cambio(actual);
      if (!resultado) return true;
      if (resultado.instrumento) {
        const { preguntas, ...datos } = resultado.instrumento;
        await tx.update(tablas.instrumento).set(datos).where(eq(tablas.instrumento.id, id));
        await guardarPreguntas(tx, id, actual.preguntas, preguntas);
      } else {
        await tx.delete(tablas.instrumento).where(eq(tablas.instrumento.id, id));
      }
      await tx.insert(tablas.evento).values(resultado.evento);
      return true;
    });
  }
}

async function leerPreguntas(conexion: Conexion, instrumentoId: string): Promise<Pregunta[]> {
  const { pregunta, opcion, rango } = tablas;
  const filas = await conexion.select().from(pregunta).where(eq(pregunta.instrumentoId, instrumentoId)).orderBy(asc(pregunta.posicion));
  const ids = filas.map((f) => f.id);
  if (ids.length === 0) return [];
  const opciones = await conexion.select().from(opcion).where(inArray(opcion.preguntaId, ids)).orderBy(asc(opcion.posicion));
  const rangos = await conexion.select().from(rango).where(inArray(rango.preguntaId, ids)).orderBy(asc(rango.intervalo));
  return filas.map(({ id, tipo, enunciado, obligatoria }): Pregunta => {
    const comun = { id, enunciado, obligatoria };
    if (tipo === 'OpcionMultiple') {
      return { ...comun, tipo, opciones: opciones.filter((o) => o.preguntaId === id).map((o) => ({ id: o.id, texto: o.texto, valor: o.valor })) };
    }
    if (tipo === 'PorRangos') {
      return { ...comun, tipo, rangos: rangos.filter((r) => r.preguntaId === id).map((r) => ({ id: r.id, etiqueta: r.etiqueta, ...r.intervalo })) };
    }
    return { ...comun, tipo };
  });
}

/** Guarda solo lo que cambió. Una pregunta conserva su identificador al editarla o moverla. */
async function guardarPreguntas(conexion: Conexion, instrumentoId: string, antes: Pregunta[], despues: Pregunta[]) {
  const { pregunta, opcion, rango } = tablas;
  const deEste = eq(pregunta.instrumentoId, instrumentoId);
  if (antes.some((a) => !despues.some((d) => d.id === a.id))) {
    await conexion.delete(pregunta).where(and(deEste, notInArray(pregunta.id, despues.map((p) => p.id))));
  }
  for (const [i, nueva] of despues.entries()) {
    const contenidoIgual = antes.includes(nueva);
    if (contenidoIgual && antes[i] === nueva) continue;
    const fila = { tipo: nueva.tipo, enunciado: nueva.enunciado, obligatoria: nueva.obligatoria, posicion: i + 1 };
    await conexion.insert(pregunta).values({ id: nueva.id, instrumentoId, ...fila }).onConflictDoUpdate({ target: pregunta.id, set: fila });
    if (contenidoIgual) continue;
    await conexion.delete(opcion).where(eq(opcion.preguntaId, nueva.id));
    await conexion.delete(rango).where(eq(rango.preguntaId, nueva.id));
    if (nueva.tipo === 'OpcionMultiple' && nueva.opciones.length > 0) {
      await conexion.insert(opcion).values(nueva.opciones.map((o, j) => ({ ...o, preguntaId: nueva.id, posicion: j + 1 })));
    }
    if (nueva.tipo === 'PorRangos' && nueva.rangos.length > 0) {
      await conexion.insert(rango).values(
        nueva.rangos.map(({ id, etiqueta, inferior, superior }) => ({ id, etiqueta, preguntaId: nueva.id, intervalo: { inferior, superior } })),
      );
    }
  }
}
