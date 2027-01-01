import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import type { Sesiones } from '../src/aplicacion/cuentas/puertos.js';
import { AppModule } from '../src/app.module.js';
import { configurar } from '../src/configurar.js';
import { RELOJ } from '../src/cuentas.module.js';
import { BASE, type Base } from '../src/infraestructura/base.module.js';
import { migrar } from '../src/infraestructura/migrar.js';
import { SESIONES } from '../src/interfaces/cuentas/sesion.guard.js';

const ANA = '00000000-0000-4000-8000-000000000001';
const LUIS = '00000000-0000-4000-8000-000000000002';
const INEXISTENTE = '00000000-0000-4000-8000-000000000009';
let app: INestApplication;
let base: Base;
let url: string;
let ahora: Date;
const tokens: Record<string, string> = {};

async function pedir(metodo: string, ruta: string, cuerpo?: unknown, quien = ANA) {
  const respuesta = await fetch(`${url}/api/instrumentos${ruta}`, {
    method: metodo,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${tokens[quien]}` },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const texto = await respuesta.text();
  return { estado: respuesta.status, cuerpo: texto ? JSON.parse(texto) : undefined };
}

const crear = async (titulo = 'Hábitos de estudio') => (await pedir('POST', '', { titulo })).cuerpo.id as string;
const abierta = (enunciado: string) => ({ tipo: 'Abierta', enunciado, obligatoria: false });
const nivel = {
  tipo: 'OpcionMultiple', enunciado: '¿Nivel de estudios?', obligatoria: true,
  opciones: [{ texto: 'Maestría', valor: 2 }, { texto: 'Licenciatura', valor: 1 }],
};
const horas = {
  tipo: 'PorRangos', enunciado: '¿Horas de estudio?', obligatoria: true,
  rangos: [{ etiqueta: '11 o más', inferior: 11, superior: null }, { etiqueta: 'Hasta 5', inferior: null, superior: 5 }],
};
const enunciados = (i: { preguntas: { enunciado: string }[] }) => i.preguntas.map((p) => p.enunciado);
const eventos = async () =>
  (await base.execute(sql`select tipo, datos, actor_id, instrumento_id from evento order by fecha, tipo`)).rows as Record<string, unknown>[];

beforeAll(async () => {
  const modulo = await Test.createTestingModule({ imports: [AppModule] }).overrideProvider(RELOJ).useValue({ ahora: () => ahora }).compile();
  app = modulo.createNestApplication();
  configurar(app);
  base = app.get(BASE);
  await migrar(base);
  await app.listen(0, '127.0.0.1');
  url = await app.getUrl();
});
afterAll(() => app?.close());
beforeEach(async () => {
  ahora = new Date('2027-02-03T12:00:00Z');
  await base.execute(sql`truncate investigador cascade`);
  for (const id of [ANA, LUIS]) {
    await base.execute(sql`insert into investigador (id, correo, nombre, contrasena_hash, esta_verificado) values (${id}, ${id}, 'N', 'h', true)`);
    tokens[id] = await app.get<Sesiones>(SESIONES).emitir(id);
  }
});

test('todo exige sesión', async () => {
  tokens.nadie = 'x';
  expect((await pedir('GET', '', undefined, 'nadie')).estado).toBe(401);
  expect((await pedir('POST', '', { titulo: 'T' }, 'nadie')).estado).toBe(401);
});

test('HU08 y HU09: crear y listar solo los propios, del más reciente al más antiguo', async () => {
  expect(await pedir('POST', '', { titulo: ' ' })).toMatchObject({ estado: 400, cuerpo: { message: ['El título es obligatorio.'] } });
  const { estado, cuerpo } = await pedir('POST', '', { titulo: ' Hábitos ', instrucciones: 'Lee con calma.', estado: 'Publicado' });
  expect(estado).toBe(201);
  expect(cuerpo).toMatchObject({ titulo: 'Hábitos', instrucciones: 'Lee con calma.', descripcion: null, estado: 'Borrador', preguntas: [] });
  expect(cuerpo.pendientes).toEqual(['Agrega al menos una pregunta.']);
  expect(cuerpo.avisos).toHaveLength(3);
  expect(cuerpo).not.toHaveProperty('duenoId');
  ahora = new Date('2027-02-03T13:00:00Z');
  const segundo = await crear('Segundo');
  await pedir('POST', `/${segundo}/preguntas`, abierta('a'));
  await pedir('POST', '', { titulo: 'De Luis' }, LUIS);
  expect((await pedir('GET', '')).cuerpo).toEqual([
    { id: segundo, titulo: 'Segundo', estado: 'Borrador', totalPreguntas: 1, fechaEdicion: '2027-02-03T13:00:00.000Z' },
    { id: cuerpo.id, titulo: 'Hábitos', estado: 'Borrador', totalPreguntas: 0, fechaEdicion: '2027-02-03T12:00:00.000Z' },
  ]);
});

test('F1: editar los datos conserva lo no enviado', async () => {
  const id = await crear();
  await pedir('PATCH', `/${id}`, { constructo: 'Autorregulación', poblacionObjetivo: 'Licenciatura' });
  const { cuerpo } = await pedir('PATCH', `/${id}`, { usoPrevisto: 'Diagnóstico', poblacionObjetivo: '' });
  expect(cuerpo).toMatchObject({ titulo: 'Hábitos de estudio', constructo: 'Autorregulación', poblacionObjetivo: null, usoPrevisto: 'Diagnóstico' });
  expect((await pedir('GET', `/${id}`)).cuerpo).toEqual(cuerpo);
  expect((await pedir('PATCH', `/${id}`, { titulo: '' })).estado).toBe(400);
  expect((await pedir('PATCH', `/${id}`, { descripcion: 'x'.repeat(5001) })).cuerpo.message).toEqual(['Descripción: máximo 5000 caracteres.']);
});

test('HU10 a HU12: los tres tipos se guardan y se leen igual', async () => {
  const id = await crear();
  for (const pregunta of [nivel, horas, abierta('¿Qué mejorarías?')]) {
    expect((await pedir('POST', `/${id}/preguntas`, pregunta)).estado).toBe(201);
  }
  const { preguntas, pendientes } = (await pedir('GET', `/${id}`)).cuerpo;
  expect(preguntas[0]).toMatchObject({ ...nivel, avisos: [] });
  expect(preguntas[1]).toMatchObject({
    tipo: 'PorRangos', avisos: ['Ningún rango incluye del 6 al 10.'],
    rangos: [{ etiqueta: 'Hasta 5', inferior: null, superior: 5 }, { etiqueta: '11 o más', inferior: 11, superior: null }],
  });
  expect(preguntas[2]).toMatchObject(abierta('¿Qué mejorarías?'));
  expect(pendientes).toEqual([]);
});

test('una pregunta inválida no se guarda', async () => {
  const id = await crear();
  const error = async (datos: object) => (await pedir('POST', `/${id}/preguntas`, datos)).cuerpo.message;
  expect(await error({ ...abierta('') })).toEqual(['El enunciado es obligatorio.']);
  expect(await error({ ...nivel, opciones: [{ texto: '', valor: 'x' }] })).toEqual(['Opción 1: escribe el texto.', 'Opción 1: el valor debe ser un número entero.']);
  expect(await error({ ...horas, rangos: [{ etiqueta: 'A', inferior: 1, superior: 5 }, { etiqueta: 'B', inferior: 5, superior: 9 }] })).toEqual(['Los rangos «A» y «B» se traslapan.']);
  expect(await error({ tipo: 'Otra', enunciado: 'x', obligatoria: true })).toEqual(['El tipo de pregunta no es válido.']);
  expect((await pedir('GET', `/${id}`)).cuerpo.preguntas).toEqual([]);
});

test('HU13: editar, duplicar, mover y eliminar conservan los identificadores y el orden', async () => {
  const id = await crear();
  for (const pregunta of [nivel, abierta('b'), horas]) await pedir('POST', `/${id}/preguntas`, pregunta);
  const [a, b, c] = (await pedir('GET', `/${id}`)).cuerpo.preguntas;

  await pedir('PUT', `/${id}/preguntas/${a.id}`, { ...nivel, obligatoria: false, opciones: [{ texto: 'Única', valor: 1 }] });
  await pedir('POST', `/${id}/preguntas/${c.id}/duplicados`);
  await pedir('PUT', `/${id}/preguntas/${c.id}/posicion`, { posicion: 1 });
  let actual = (await pedir('GET', `/${id}`)).cuerpo;
  expect(actual.preguntas.slice(0, 3).map((p: { id: string }) => p.id)).toEqual([c.id, a.id, b.id]);
  expect(enunciados(actual)[3]).toBe(horas.enunciado);
  expect(actual.preguntas[3].rangos).toHaveLength(2);
  expect(actual.preguntas[1]).toMatchObject({ obligatoria: false, opciones: [{ texto: 'Única', valor: 1 }] });
  expect(actual.pendientes).toEqual(['La pregunta 2 necesita al menos 2 opciones.']);

  await pedir('DELETE', `/${id}/preguntas/${a.id}`);
  actual = (await pedir('GET', `/${id}`)).cuerpo;
  expect(enunciados(actual)).toEqual([horas.enunciado, 'b', horas.enunciado]);
  const { rows } = await base.execute(sql`select posicion from pregunta order by posicion`);
  expect(rows.map((r) => r.posicion)).toEqual([1, 2, 3]);
  expect((await pedir('DELETE', `/${id}/preguntas/${a.id}`)).estado).toBe(404);
  expect((await pedir('PUT', `/${id}/preguntas/${b.id}/posicion`, { posicion: 9 })).estado).toBe(400);
});

test('dos cambios simultáneos no se pierden', async () => {
  const id = await crear();
  const estados = await Promise.all(['a', 'b', 'c', 'd', 'e'].map((e) => pedir('POST', `/${id}/preguntas`, abierta(e))));
  expect(estados.map((r) => r.estado)).toEqual([201, 201, 201, 201, 201]);
  expect(enunciados((await pedir('GET', `/${id}`)).cuerpo).sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
});

test('RN-05: otro investigador no consulta ni modifica; lo inexistente responde 404', async () => {
  const id = await crear();
  const { preguntas: [p] } = (await pedir('POST', `/${id}/preguntas`, abierta('a'))).cuerpo;
  const intentos: [string, string, unknown?][] = [
    ['GET', ''], ['PATCH', '', { titulo: 'X' }], ['DELETE', ''], ['POST', '/preguntas', abierta('x')], ['PUT', `/preguntas/${p.id}`, abierta('x')],
    ['DELETE', `/preguntas/${p.id}`], ['POST', `/preguntas/${p.id}/duplicados`], ['PUT', `/preguntas/${p.id}/posicion`, { posicion: 1 }],
  ];
  for (const [metodo, ruta, cuerpo] of intentos) {
    expect([metodo, ruta, (await pedir(metodo, `/${id}${ruta}`, cuerpo, LUIS)).estado]).toEqual([metodo, ruta, 403]);
    expect([metodo, ruta, (await pedir(metodo, `/${INEXISTENTE}${ruta}`, cuerpo)).estado]).toEqual([metodo, ruta, 404]);
  }
  expect((await pedir('GET', '/no-es-uuid')).estado).toBe(404);
  expect(await eventos()).toHaveLength(2);
});

test('RF-14: fuera de Borrador no se modifica; RN-11: publicado no se descarta', async () => {
  const id = await crear();
  await base.execute(sql`update instrumento set estado = 'EnRevision'`);
  expect((await pedir('PATCH', `/${id}`, { titulo: 'X' })).estado).toBe(409);
  expect((await pedir('POST', `/${id}/preguntas`, abierta('x'))).estado).toBe(409);
  await base.execute(sql`update instrumento set estado = 'Publicado'`);
  expect((await pedir('DELETE', `/${id}`)).estado).toBe(409);
  expect((await pedir('GET', `/${id}`)).cuerpo).toMatchObject({ titulo: 'Hábitos de estudio', estado: 'Publicado' });
});

test('HU14 y RN-38: descartar borra el contenido y conserva los eventos', async () => {
  const id = await crear();
  ahora = new Date('2027-02-03T12:01:00Z');
  await pedir('POST', `/${id}/preguntas`, nivel);
  await pedir('PATCH', `/${id}`, { titulo: 'Hábitos de estudio' }); // sin cambios: no deja evento
  ahora = new Date('2027-02-03T12:02:00Z');
  expect(await pedir('DELETE', `/${id}`)).toEqual({ estado: 204, cuerpo: undefined });
  expect((await pedir('GET', `/${id}`)).estado).toBe(404);
  const { rows } = await base.execute(sql`select (select count(*) from instrumento) + (select count(*) from pregunta) + (select count(*) from opcion) as total`);
  expect(Number(rows[0]!.total)).toBe(0);
  const comun = { actor_id: ANA, instrumento_id: id };
  expect(await eventos()).toEqual([
    { ...comun, tipo: 'InstrumentoCreado', datos: { titulo: 'Hábitos de estudio' } },
    { ...comun, tipo: 'InstrumentoEditado', datos: { cambio: 'PreguntaAgregada' } },
    { ...comun, tipo: 'InstrumentoDescartado', datos: { titulo: 'Hábitos de estudio' } },
  ]);
});

test('la base impide editar o borrar eventos y guardar rangos traslapados', async () => {
  const id = await crear();
  const { preguntas: [p] } = (await pedir('POST', `/${id}/preguntas`, horas)).cuerpo;
  const causa = (consulta: Promise<unknown>) => consulta.then(() => '', (e: Error) => (e.cause as Error).message);
  expect(await causa(base.execute(sql`update evento set tipo = 'X'`))).toContain('no se edita ni se borra');
  expect(await causa(base.execute(sql`delete from evento`))).toContain('no se edita ni se borra');
  expect(await causa(base.execute(sql`insert into rango values (gen_random_uuid(), ${p.id}, 'X', '[3,20]')`))).toContain('rango_sin_traslape');
});
