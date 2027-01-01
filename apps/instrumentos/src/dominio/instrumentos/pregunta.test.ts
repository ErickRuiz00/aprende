import { describe, expect, test } from 'vitest';
import { crearPregunta, type DatosDePregunta, faltaEnPregunta, huecos, type Pregunta } from './pregunta.js';

let n = 0;
const nuevoId = () => `id${++n}`;
const crear = (datos: Partial<DatosDePregunta>) =>
  crearPregunta('p1', { tipo: 'Abierta', enunciado: '¿Edad?', obligatoria: true, ...datos }, nuevoId);
const errores = (datos: Partial<DatosDePregunta>) => {
  try {
    crear(datos);
  } catch (error) {
    return (error as { detalle: string[] }).detalle;
  }
  return [];
};
const opciones = (...lista: [string, unknown][]): Partial<DatosDePregunta> => ({
  tipo: 'OpcionMultiple',
  opciones: lista.map(([texto, valor]) => ({ texto, valor })),
});
const rangos = (...lista: [unknown, unknown][]): Partial<DatosDePregunta> => ({
  tipo: 'PorRangos',
  rangos: lista.map(([inferior, superior], i) => ({ etiqueta: `R${i + 1}`, inferior, superior })),
});
const limites = (p: Pregunta) => (p.tipo === 'PorRangos' ? p.rangos.map((r) => [r.inferior, r.superior]) : []);

test('el enunciado es obligatorio en los tres tipos', () => {
  for (const tipo of ['OpcionMultiple', 'PorRangos', 'Abierta'] as const) {
    expect(errores({ tipo, enunciado: '  ' })).toEqual(['El enunciado es obligatorio.']);
  }
});

describe('HU10: opción múltiple', () => {
  test('guarda las opciones en orden, con su valor', () => {
    expect(crear(opciones([' Sí ', 1], ['No', -2]))).toMatchObject({ opciones: [{ texto: 'Sí', valor: 1 }, { texto: 'No', valor: -2 }] });
  });
  test('exige texto y valor entero', () => {
    expect(errores(opciones(['', 1], ['No', 1.5], ['Otro', null], ['Más', '4'], ['Enorme', 2 ** 31]))).toEqual([
      'Opción 1: escribe el texto.',
      'Opción 2: el valor debe ser un número entero.',
      'Opción 3: el valor debe ser un número entero.',
      'Opción 4: el valor debe ser un número entero.',
      'Opción 5: el valor debe ser un número entero.',
    ]);
  });
  test('los valores no se repiten', () => {
    expect(errores(opciones(['Sí', 1], ['No', 1]))).toEqual(['Los valores de las opciones deben ser distintos.']);
  });
  test('RN-07: con menos de dos se guarda, pero queda pendiente', () => {
    expect(faltaEnPregunta(crear(opciones(['Sí', 1])))).toBe('necesita al menos 2 opciones.');
    expect(faltaEnPregunta(crear(opciones(['Sí', 1], ['No', 2])))).toBeUndefined();
  });
});

describe('HU11: por rangos', () => {
  test('acepta extremos abiertos y los ordena de menor a mayor', () => {
    expect(limites(crear(rangos([41, null], [18, 40], [null, 17])))).toEqual([[null, 17], [18, 40], [41, null]]);
  });
  test('un rango puede ser de un solo valor', () => {
    expect(limites(crear(rangos([0, 0], [1, 5])))).toEqual([[0, 0], [1, 5]]);
  });
  test('valida etiqueta y límites', () => {
    expect(errores({ tipo: 'PorRangos', rangos: [{ etiqueta: '', inferior: 5, superior: 1 }] })).toEqual([
      'Rango 1: escribe la etiqueta.',
      'Rango 1: el límite inferior no puede ser mayor que el superior.',
    ]);
    expect(errores(rangos([null, null], [1.5, 2], ['x', null]))).toEqual([
      'Rango 1: escribe al menos un límite.',
      'Rango 2: los límites deben ser números enteros.',
      'Rango 3: los límites deben ser números enteros.',
    ]);
  });
  test.each([
    ['comparten un límite', rangos([0, 5], [5, 10])],
    ['uno contiene al otro', rangos([0, 100], [10, 20])],
    ['dos sin límite superior', rangos([0, null], [10, null])],
    ['dos sin límite inferior', rangos([null, 5], [null, 9])],
    ['iguales', rangos([1, 2], [1, 2])],
  ])('RN-08: rechaza el traslape: %s', (_, datos) => {
    expect(errores(datos)).toEqual([expect.stringContaining('se traslapan')]);
  });
  test('RF-13: advierte los huecos y permite guardar', () => {
    const pregunta = crear(rangos([null, 5], [7, 10], [20, null]));
    expect(pregunta.tipo === 'PorRangos' && huecos(pregunta.rangos)).toEqual(['Ningún rango incluye el 6.', 'Ningún rango incluye del 11 al 19.']);
    const continua = crear(rangos([0, 5], [6, 10]));
    expect(continua.tipo === 'PorRangos' && huecos(continua.rangos)).toEqual([]);
  });
  test('RN-08: con menos de dos se guarda, pero queda pendiente', () => {
    expect(faltaEnPregunta(crear(rangos([0, 5])))).toBe('necesita al menos 2 rangos.');
  });
});
