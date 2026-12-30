import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configurar } from '../src/configurar.js';
import { CORREO, RELOJ } from '../src/cuentas.module.js';
import { BASE, type Base } from '../src/infraestructura/base.module.js';
import { migrar } from '../src/infraestructura/migrar.js';

let app: INestApplication;
let base: Base;
let url: string;
let ahora: Date;
let codigo: string;

const ana = { nombre: 'Ana López', correo: 'ana@universidad.mx', contrasena: 'Abcdefg1', confirmacion: 'Abcdefg1' };

async function pedir(metodo: string, ruta: string, cuerpo?: unknown, token?: string) {
  const respuesta = await fetch(`${url}/api/cuentas/${ruta}`, {
    method: metodo,
    headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const texto = await respuesta.text();
  return { estado: respuesta.status, cuerpo: texto ? JSON.parse(texto) : undefined };
}

async function sesion() {
  await pedir('POST', 'registro', ana);
  await pedir('POST', 'verificacion', { codigo });
  return (await pedir('POST', 'iniciar-sesion', ana)).cuerpo.token as string;
}

beforeAll(async () => {
  const guardar = async (_: string, c: string) => void (codigo = c);
  const modulo = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(CORREO).useValue({ enviarVerificacion: guardar, enviarRecuperacion: guardar })
    .overrideProvider(RELOJ).useValue({ ahora: () => ahora })
    .compile();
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
});

test('HU01 a HU03: registrar, verificar e iniciar sesión', async () => {
  expect(await pedir('POST', 'registro', ana)).toEqual({ estado: 201, cuerpo: undefined });
  expect((await pedir('POST', 'iniciar-sesion', ana)).estado).toBe(403);
  expect(await pedir('POST', 'verificacion', { codigo })).toEqual({ estado: 200, cuerpo: { correo: ana.correo } });
  expect((await pedir('POST', 'verificacion', { codigo })).estado).toBe(404);
  const { estado, cuerpo } = await pedir('POST', 'iniciar-sesion', { ...ana, correo: 'ANA@universidad.mx' });
  expect(estado).toBe(200);
  const [cabecera, datos] = cuerpo.token.split('.').map((p: string) => { try { return JSON.parse(Buffer.from(p, 'base64url').toString()); } catch { return null; } });
  expect(cabecera).toEqual({ alg: 'RS256' });
  expect(Object.keys(datos).sort()).toEqual(['exp', 'iat', 'sub']);
  expect(datos.exp - datos.iat).toBe(4 * 3600);
});

test('la base guarda argon2id y ningún secreto en claro', async () => {
  await pedir('POST', 'registro', ana);
  const { rows } = await base.execute(sql`select * from investigador`);
  expect(rows[0]!.contrasena_hash).toMatch(/^\$argon2id\$/);
  expect(JSON.stringify(rows)).not.toContain(ana.contrasena);
  expect(JSON.stringify(rows)).not.toContain(codigo);
});

describe('HU01: validaciones', () => {
  test('indica cada dato que falta', async () => {
    const { estado, cuerpo } = await pedir('POST', 'registro', { nombre: ' ' });
    expect(estado).toBe(400);
    expect(cuerpo).toEqual({
      statusCode: 400,
      error: 'Bad Request',
      message: ['El nombre es obligatorio.', 'El correo es obligatorio.', 'La contraseña es obligatoria.', 'La confirmación de la contraseña es obligatoria.'],
    });
  });
  test('rechaza correo y contraseña con mal formato', async () => {
    expect((await pedir('POST', 'registro', { ...ana, correo: 'ana@' })).cuerpo.message).toEqual(['El correo no es válido.']);
    expect((await pedir('POST', 'registro', { ...ana, contrasena: 'corta' })).cuerpo.message).toHaveLength(2);
  });
  test('rechaza un correo ya verificado', async () => {
    await sesion();
    expect((await pedir('POST', 'registro', ana)).estado).toBe(409);
  });
  test('dos registros simultáneos dejan una sola cuenta', async () => {
    const r = await Promise.all([pedir('POST', 'registro', ana), pedir('POST', 'registro', ana)]);
    expect(r.map((x) => x.estado)).toEqual([201, 201]);
    expect((await base.execute(sql`select 1 from investigador`)).rows).toHaveLength(1);
  });
});

test('HU05: recuperar la contraseña con un enlace de un solo uso', async () => {
  await sesion();
  expect((await pedir('POST', 'recuperacion', { correo: 'nadie@universidad.mx' })).estado).toBe(204);
  expect((await pedir('POST', 'recuperacion', ana)).estado).toBe(204);
  const nueva = { codigo, contrasena: 'Zyxwvut9', confirmacion: 'Zyxwvut9' };
  const usos = await Promise.all([1, 2, 3].map(() => pedir('POST', 'recuperacion/restablecimiento', nueva)));
  expect(usos.map((u) => u.estado).sort()).toEqual([204, 404, 404]);
  expect((await pedir('POST', 'iniciar-sesion', ana)).estado).toBe(401);
  expect((await pedir('POST', 'iniciar-sesion', { ...ana, contrasena: 'Zyxwvut9' })).estado).toBe(200);
});

test('HU06: cambiar la contraseña', async () => {
  const token = await sesion();
  const cambio = { actual: 'Abcdefg1', contrasena: 'Zyxwvut9', confirmacion: 'Zyxwvut9' };
  expect((await pedir('PUT', 'perfil/contrasena', { ...cambio, actual: 'mala' }, token)).estado).toBe(400);
  expect((await pedir('PUT', 'perfil/contrasena', cambio, token)).estado).toBe(204);
  expect((await pedir('POST', 'iniciar-sesion', { ...ana, contrasena: 'Zyxwvut9' })).estado).toBe(200);
});

test('HU07: editar nombre e institución, nunca el correo', async () => {
  const token = await sesion();
  const cambios = { nombre: 'Ana L.', institucion: 'IPN', correo: 'otro@universidad.mx' };
  expect((await pedir('PATCH', 'perfil', cambios, token)).cuerpo).toEqual({ correo: ana.correo, nombre: 'Ana L.', institucion: 'IPN' });
  expect((await pedir('PATCH', 'perfil', { institucion: '' }, token)).cuerpo.institucion).toBeNull();
  expect((await pedir('PATCH', 'perfil', { nombre: '' }, token)).cuerpo.message).toEqual(['El nombre es obligatorio.']);
  expect((await pedir('GET', 'perfil', undefined, token)).cuerpo).toEqual({ correo: ana.correo, nombre: 'Ana L.', institucion: null });
});

test('la sesión vence a las 4 horas y no acepta tokens alterados', async () => {
  const token = await sesion();
  expect((await pedir('GET', 'perfil')).estado).toBe(401);
  const [, datos, firma] = token.split('.');
  const sinFirma = Buffer.from('{"alg":"none"}').toString('base64url');
  expect((await pedir('GET', 'perfil', undefined, `${sinFirma}.${datos}.`)).estado).toBe(401);
  expect((await pedir('GET', 'perfil', undefined, `${sinFirma}.${datos}.${firma}`)).estado).toBe(401);
  ahora = new Date(ahora.getTime() + 4 * 3_600_000 - 1000);
  expect((await pedir('GET', 'perfil', undefined, token)).estado).toBe(200);
  ahora = new Date(ahora.getTime() + 1000);
  expect((await pedir('GET', 'perfil', undefined, token)).estado).toBe(401);
});
