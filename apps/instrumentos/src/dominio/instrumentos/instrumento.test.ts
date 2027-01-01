import { describe, expect, test } from 'vitest';
import * as reglas from './instrumento.js';
import type { Instrumento } from './instrumento.js';
import type { Pregunta } from './pregunta.js';

const ahora = new Date('2027-02-03T12:00:00Z');
let n = 0;
const nuevoId = () => `nuevo${++n}`;
const abierta = (id: string): Pregunta => ({ id, tipo: 'Abierta', enunciado: id, obligatoria: false });
const base: Instrumento = {
  ...reglas.crearInstrumento('i1', 'ana', { titulo: ' Hábitos ', descripcion: ' ' }, ahora),
  preguntas: ['a', 'b', 'c'].map(abierta),
};
const ids = (i: Instrumento) => i.preguntas.map((p) => p.id);

test('HU09: nace en Borrador, con dueño y sin preguntas', () => {
  expect(reglas.crearInstrumento('i1', 'ana', { titulo: ' Hábitos ', descripcion: ' ' }, ahora)).toEqual({
    id: 'i1', duenoId: 'ana', titulo: 'Hábitos', descripcion: null, instrucciones: null, constructo: null, poblacionObjetivo: null,
    usoPrevisto: null, limitaciones: null, estado: 'Borrador', fechaCreacion: ahora, preguntas: [],
  });
  expect(() => reglas.crearInstrumento('i1', 'ana', { titulo: ' ' }, ahora)).toThrow('El título es obligatorio.');
});

test('editar cambia solo lo enviado; vacío quita el dato', () => {
  const editado = reglas.editarDatos(base, { constructo: 'Autoeficacia' });
  expect(editado).toEqual({ ...base, constructo: 'Autoeficacia' });
  expect(reglas.editarDatos(editado, { constructo: '' }).constructo).toBeNull();
  expect(reglas.editarDatos(base, { titulo: 'Hábitos' })).toBe(base);
  expect(() => reglas.editarDatos(base, { titulo: '' })).toThrow('obligatorio');
});

test('RN-05: solo el dueño edita y solo en Borrador', () => {
  expect(() => reglas.exigirEdicion(base, 'ana')).not.toThrow();
  expect(() => reglas.exigirEdicion(base, 'luis')).toThrow('No tienes acceso');
  for (const estado of ['EnRevision', 'Aprobado', 'Publicado'] as const) {
    expect(() => reglas.exigirEdicion({ ...base, estado }, 'ana')).toThrow('en Borrador');
  }
});

test('RN-11: se descarta mientras no esté publicado', () => {
  for (const estado of ['Borrador', 'EnRevision', 'Aprobado'] as const) {
    expect(() => reglas.exigirDescarte({ ...base, estado }, 'ana')).not.toThrow();
  }
  expect(() => reglas.exigirDescarte({ ...base, estado: 'Publicado' }, 'ana')).toThrow('publicado');
  expect(() => reglas.exigirDescarte(base, 'luis')).toThrow('No tienes acceso');
});

describe('HU13: administrar preguntas', () => {
  test('agregar, reemplazar y eliminar', () => {
    expect(ids(reglas.agregarPregunta(base, abierta('d')))).toEqual(['a', 'b', 'c', 'd']);
    expect(reglas.reemplazarPregunta(base, { ...abierta('b'), enunciado: 'Otro' }).preguntas[1]!.enunciado).toBe('Otro');
    expect(ids(reglas.eliminarPregunta(base, 'b'))).toEqual(['a', 'c']);
    expect(() => reglas.eliminarPregunta(base, 'z')).toThrow('La pregunta no existe.');
  });
  test('duplicar pone la copia justo después, con identificadores nuevos', () => {
    const original: Pregunta = { id: 'b', tipo: 'OpcionMultiple', enunciado: 'b', obligatoria: true, opciones: [{ id: 'o1', texto: 'Sí', valor: 1 }] };
    const { preguntas } = reglas.duplicarPregunta(reglas.reemplazarPregunta(base, original), 'b', nuevoId);
    expect(preguntas).toHaveLength(4);
    expect(preguntas[2]).toEqual({ ...original, id: expect.stringContaining('nuevo'), opciones: [{ id: expect.stringContaining('nuevo'), texto: 'Sí', valor: 1 }] });
  });
  test('mover reordena el resto', () => {
    expect(ids(reglas.moverPregunta(base, 'a', 3))).toEqual(['b', 'c', 'a']);
    expect(ids(reglas.moverPregunta(base, 'c', 1))).toEqual(['c', 'a', 'b']);
    expect(reglas.moverPregunta(base, 'b', 2)).toBe(base);
    for (const posicion of [0, 4, 1.5]) expect(() => reglas.moverPregunta(base, 'b', posicion)).toThrow('posición');
  });
});

test('RN-06 a RN-08: pendientes para enviar a revisión', () => {
  expect(reglas.pendientes({ ...base, preguntas: [] })).toEqual(['Agrega al menos una pregunta.']);
  expect(reglas.pendientes(base)).toEqual([]);
  const incompleta: Pregunta = { id: 'd', tipo: 'OpcionMultiple', enunciado: 'd', obligatoria: true, opciones: [] };
  expect(reglas.pendientes(reglas.agregarPregunta(base, incompleta))).toEqual(['La pregunta 4 necesita al menos 2 opciones.']);
});

test('constructo, población y uso se recomiendan', () => {
  expect(reglas.recomendaciones(base)).toHaveLength(3);
  expect(reglas.recomendaciones({ ...base, constructo: 'c', poblacionObjetivo: 'p', usoPrevisto: 'u' })).toEqual([]);
});

test('RN-21: solo un aprobado vuelve a Borrador', () => {
  expect(reglas.devolverABorrador({ ...base, estado: 'Aprobado' }, 'ana').estado).toBe('Borrador');
  expect(() => reglas.devolverABorrador({ ...base, estado: 'Aprobado' }, 'luis')).toThrow('No tienes acceso');
  expect(() => reglas.devolverABorrador({ ...base, estado: 'Publicado' }, 'ana')).toThrow('aprobado');
});

test('HU15: copia uno publicado sin modificarlo', () => {
  const publicado: Instrumento = { ...base, estado: 'Publicado' };
  const copia = reglas.copiarInstrumento(publicado, 'ana', ahora, nuevoId);
  expect(copia).toMatchObject({ titulo: 'Hábitos', estado: 'Borrador', duenoId: 'ana' });
  expect(copia.id).not.toBe(publicado.id);
  expect(copia.preguntas.map((p) => p.enunciado)).toEqual(['a', 'b', 'c']);
  expect(ids(copia)).not.toEqual(ids(publicado));
  expect(publicado.estado).toBe('Publicado');
  expect(() => reglas.copiarInstrumento(base, 'ana', ahora, nuevoId)).toThrow('publicado');
});
