import { ErrorDeNegocio } from '../error.js';
import { copiarPregunta, faltaEnPregunta, type Pregunta } from './pregunta.js';

export const ESTADOS = ['Borrador', 'EnRevision', 'Aprobado', 'Publicado'] as const; // RN-04
export type Estado = (typeof ESTADOS)[number];

export interface DatosDeInstrumento {
  titulo: string;
  descripcion: string | null;
  /** Texto que lee el participante antes de contestar. */
  instrucciones: string | null;
  constructo: string | null;
  poblacionObjetivo: string | null;
  usoPrevisto: string | null;
  limitaciones: string | null;
}

/** Las preguntas están en orden: la posición de cada una es su lugar en la lista. */
export interface Instrumento extends DatosDeInstrumento {
  id: string;
  duenoId: string;
  estado: Estado;
  fechaCreacion: Date;
  preguntas: Pregunta[];
}

export type Cambios = { titulo?: string } & { [C in Exclude<keyof DatosDeInstrumento, 'titulo'>]?: string };

const SIN_DATOS: DatosDeInstrumento = {
  titulo: '',
  descripcion: null,
  instrucciones: null,
  constructo: null,
  poblacionObjetivo: null,
  usoPrevisto: null,
  limitaciones: null,
};
const CAMPOS = Object.keys(SIN_DATOS) as (keyof DatosDeInstrumento)[];

function aplicar<T extends DatosDeInstrumento>(actual: T, cambios: Cambios): T {
  const nuevo = { ...actual };
  for (const campo of CAMPOS) {
    const valor = cambios[campo]?.trim();
    if (valor === undefined) continue;
    if (campo === 'titulo') nuevo.titulo = valor;
    else nuevo[campo] = valor || null;
  }
  if (!nuevo.titulo) throw new ErrorDeNegocio('datos', 'El título es obligatorio.');
  return CAMPOS.some((campo) => nuevo[campo] !== actual[campo]) ? nuevo : actual;
}

/** RN-04: nace en Borrador y su creador es su dueño. */
export const crearInstrumento = (id: string, duenoId: string, datos: Cambios, ahora: Date): Instrumento => ({
  id,
  duenoId,
  ...aplicar(SIN_DATOS, datos),
  estado: 'Borrador',
  fechaCreacion: ahora,
  preguntas: [],
});

export function exigirDueno(instrumento: Instrumento, investigadorId: string) {
  if (instrumento.duenoId !== investigadorId) throw new ErrorDeNegocio('permiso', 'No tienes acceso a este instrumento.');
}

/** RN-05 y RF-14. */
export function exigirEdicion(instrumento: Instrumento, investigadorId: string) {
  exigirDueno(instrumento, investigadorId);
  if (instrumento.estado !== 'Borrador') throw new ErrorDeNegocio('conflicto', 'Solo puedes modificar un instrumento en Borrador.');
}

/** RN-11. */
export function exigirDescarte(instrumento: Instrumento, investigadorId: string) {
  exigirDueno(instrumento, investigadorId);
  if (instrumento.estado === 'Publicado') throw new ErrorDeNegocio('conflicto', 'Un instrumento publicado no se puede descartar.');
}

/** Sin cambios, devuelve el mismo objeto. */
export const editarDatos = (instrumento: Instrumento, cambios: Cambios): Instrumento => aplicar(instrumento, cambios);

export const agregarPregunta = (instrumento: Instrumento, pregunta: Pregunta): Instrumento => ({
  ...instrumento,
  preguntas: [...instrumento.preguntas, pregunta],
});

function indiceDe(instrumento: Instrumento, preguntaId: string) {
  const indice = instrumento.preguntas.findIndex((p) => p.id === preguntaId);
  if (indice < 0) throw new ErrorDeNegocio('noExiste', 'La pregunta no existe.');
  return indice;
}

export const reemplazarPregunta = (instrumento: Instrumento, pregunta: Pregunta): Instrumento => ({
  ...instrumento,
  preguntas: instrumento.preguntas.with(indiceDe(instrumento, pregunta.id), pregunta),
});

export const eliminarPregunta = (instrumento: Instrumento, preguntaId: string): Instrumento => ({
  ...instrumento,
  preguntas: instrumento.preguntas.toSpliced(indiceDe(instrumento, preguntaId), 1),
});

/** La copia queda justo después de la original (HU13). */
export function duplicarPregunta(instrumento: Instrumento, preguntaId: string, nuevoId: () => string): Instrumento {
  const indice = indiceDe(instrumento, preguntaId);
  return { ...instrumento, preguntas: instrumento.preguntas.toSpliced(indice + 1, 0, copiarPregunta(instrumento.preguntas[indice]!, nuevoId)) };
}

/** La posición empieza en 1. */
export function moverPregunta(instrumento: Instrumento, preguntaId: string, posicion: number): Instrumento {
  const indice = indiceDe(instrumento, preguntaId);
  if (!Number.isInteger(posicion) || posicion < 1 || posicion > instrumento.preguntas.length) {
    throw new ErrorDeNegocio('datos', 'La posición no es válida.');
  }
  if (posicion === indice + 1) return instrumento;
  const pregunta = instrumento.preguntas[indice]!;
  return { ...instrumento, preguntas: instrumento.preguntas.toSpliced(indice, 1).toSpliced(posicion - 1, 0, pregunta) };
}

/** RN-06 a RN-08: lo que impide enviarlo a revisión. El título nunca está vacío. */
export function pendientes(instrumento: Instrumento): string[] {
  if (instrumento.preguntas.length === 0) return ['Agrega al menos una pregunta.'];
  return instrumento.preguntas.flatMap((pregunta, i) => {
    const falta = faltaEnPregunta(pregunta);
    return falta ? [`La pregunta ${i + 1} ${falta}`] : [];
  });
}

/** RN-33: solo se recomienda completar estos datos; no bloquea el envío. */
export function recomendaciones(instrumento: Instrumento): string[] {
  const avisos: string[] = [];
  if (!instrumento.constructo) avisos.push('Falta el constructo: qué mide el instrumento.');
  if (!instrumento.poblacionObjetivo) avisos.push('Falta la población objetivo: a quién se dirige.');
  if (!instrumento.usoPrevisto) avisos.push('Falta el uso previsto: para qué se usarán los resultados.');
  return avisos;
}

/** RN-21 y RF-15: obliga a pasar por una nueva ronda de revisión. */
export function devolverABorrador(instrumento: Instrumento, investigadorId: string): Instrumento {
  exigirDueno(instrumento, investigadorId);
  if (instrumento.estado !== 'Aprobado') throw new ErrorDeNegocio('conflicto', 'Solo un instrumento aprobado se puede devolver a Borrador.');
  return { ...instrumento, estado: 'Borrador' };
}

/** RF-17 y RN-23: un instrumento nuevo a partir de uno publicado, que no cambia. */
export function copiarInstrumento(original: Instrumento, investigadorId: string, ahora: Date, nuevoId: () => string): Instrumento {
  exigirDueno(original, investigadorId);
  if (original.estado !== 'Publicado') throw new ErrorDeNegocio('conflicto', 'Solo puedes crear uno nuevo a partir de un instrumento publicado.');
  return {
    ...original,
    id: nuevoId(),
    estado: 'Borrador',
    fechaCreacion: ahora,
    preguntas: original.preguntas.map((p) => copiarPregunta(p, nuevoId)),
  };
}
