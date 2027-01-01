import { ErrorDeNegocio } from '../error.js';

export interface Opcion {
  id: string;
  texto: string;
  valor: number;
}

/** Límites incluidos en el rango. Un límite nulo es un extremo abierto (RF-10). */
export interface Rango {
  id: string;
  etiqueta: string;
  inferior: number | null;
  superior: number | null;
}

type Contenido =
  | { tipo: 'OpcionMultiple'; opciones: Opcion[] }
  | { tipo: 'PorRangos'; rangos: Rango[] }
  | { tipo: 'Abierta' };

export type TipoDePregunta = Contenido['tipo'];
export type Pregunta = { id: string; enunciado: string; obligatoria: boolean } & Contenido;

/** Lo que escribe el investigador, todavía sin validar: los números pueden llegar vacíos o con texto. */
export interface DatosDePregunta {
  tipo: TipoDePregunta;
  enunciado: string;
  obligatoria: boolean;
  opciones?: { texto: string; valor: unknown }[];
  rangos?: { etiqueta: string; inferior: unknown; superior: unknown }[];
}

const MAYOR_ENTERO = 2_147_483_647; // INTEGER de PostgreSQL
const esEntero = (valor: unknown): valor is number => Number.isInteger(valor) && Math.abs(valor as number) <= MAYOR_ENTERO;

/** Valida los datos (HU10 a HU12) y arma la pregunta. Permite menos de dos opciones o rangos mientras es borrador. */
export function crearPregunta(id: string, datos: DatosDePregunta, nuevoId: () => string): Pregunta {
  const errores: string[] = [];
  const enunciado = datos.enunciado.trim();
  if (!enunciado) errores.push('El enunciado es obligatorio.');
  const contenido = crearContenido(datos, nuevoId, errores);
  if (errores.length > 0) throw new ErrorDeNegocio('datos', errores);
  return { id, enunciado, obligatoria: datos.obligatoria, ...contenido };
}

function crearContenido(datos: DatosDePregunta, nuevoId: () => string, errores: string[]): Contenido {
  if (datos.tipo === 'OpcionMultiple') return { tipo: datos.tipo, opciones: crearOpciones(datos.opciones ?? [], nuevoId, errores) };
  if (datos.tipo === 'PorRangos') return { tipo: datos.tipo, rangos: crearRangos(datos.rangos ?? [], nuevoId, errores) };
  return { tipo: 'Abierta' };
}

function crearOpciones(datos: NonNullable<DatosDePregunta['opciones']>, nuevoId: () => string, errores: string[]): Opcion[] {
  const opciones = datos.map(({ texto, valor }, i) => {
    if (!texto.trim()) errores.push(`Opción ${i + 1}: escribe el texto.`);
    if (!esEntero(valor)) errores.push(`Opción ${i + 1}: el valor debe ser un número entero.`);
    return { id: nuevoId(), texto: texto.trim(), valor: valor as number };
  });
  const valores = opciones.map((o) => o.valor).filter(esEntero);
  if (new Set(valores).size < valores.length) errores.push('Los valores de las opciones deben ser distintos.');
  return opciones;
}

function crearRangos(datos: NonNullable<DatosDePregunta['rangos']>, nuevoId: () => string, errores: string[]): Rango[] {
  const previos = errores.length;
  const rangos = datos.map(({ etiqueta, inferior, superior }, i) => {
    const error = (mensaje: string) => errores.push(`Rango ${i + 1}: ${mensaje}`);
    if (!etiqueta.trim()) error('escribe la etiqueta.');
    if ([inferior, superior].some((limite) => limite !== null && !esEntero(limite))) error('los límites deben ser números enteros.');
    else if (inferior === null && superior === null) error('escribe al menos un límite.');
    else if (inferior !== null && superior !== null && (inferior as number) > (superior as number)) {
      error('el límite inferior no puede ser mayor que el superior.');
    }
    return { id: nuevoId(), etiqueta: etiqueta.trim(), inferior: inferior as number | null, superior: superior as number | null };
  });
  if (errores.length > previos) return rangos;
  const ordenados = rangos.sort((a, b) => (a.inferior ?? -Infinity) - (b.inferior ?? -Infinity));
  for (const [a, b] of parejas(ordenados)) {
    if ((b.inferior ?? -Infinity) <= (a.superior ?? Infinity)) errores.push(`Los rangos «${a.etiqueta}» y «${b.etiqueta}» se traslapan.`); // RN-08
  }
  return ordenados;
}

/** Valores enteros que ningún rango cubre. Solo se advierte (RF-13). */
export function huecos(rangos: Rango[]): string[] {
  return parejas(rangos).flatMap(([a, b]) => {
    const desde = a.superior! + 1;
    const hasta = b.inferior! - 1;
    if (desde > hasta) return [];
    return [desde === hasta ? `Ningún rango incluye el ${desde}.` : `Ningún rango incluye del ${desde} al ${hasta}.`];
  });
}

const parejas = <T>(lista: T[]): [T, T][] => lista.slice(1).map((siguiente, i) => [lista[i]!, siguiente]);

/** RN-07 y RN-08: lo que le falta a la pregunta para poder enviarse a revisión. */
export function faltaEnPregunta(pregunta: Pregunta): string | undefined {
  if (pregunta.tipo === 'OpcionMultiple' && pregunta.opciones.length < 2) return 'necesita al menos 2 opciones.';
  if (pregunta.tipo === 'PorRangos' && pregunta.rangos.length < 2) return 'necesita al menos 2 rangos.';
  return undefined;
}

/** Copia con identificadores nuevos (HU13 y HU15). */
export function copiarPregunta(pregunta: Pregunta, nuevoId: () => string): Pregunta {
  const id = nuevoId();
  if (pregunta.tipo === 'OpcionMultiple') return { ...pregunta, id, opciones: pregunta.opciones.map((o) => ({ ...o, id: nuevoId() })) };
  if (pregunta.tipo === 'PorRangos') return { ...pregunta, id, rangos: pregunta.rangos.map((r) => ({ ...r, id: nuevoId() })) };
  return { ...pregunta, id };
}
