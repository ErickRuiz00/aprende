import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configurar } from '../src/configurar.js';
import { BASE, type Base } from '../src/infraestructura/base.module.js';

let app: INestApplication;
let url: string;

beforeAll(async () => {
  app = await NestFactory.create(AppModule, { logger: ['error'] });
  configurar(app);
  await app.listen(0, '127.0.0.1');
  url = await app.getUrl();
});
afterAll(() => app?.close());

test('responde en /api/salud', async () => {
  const respuesta = await fetch(`${url}/api/salud`);
  expect(respuesta.status).toBe(200);
  expect(await respuesta.json()).toEqual({ estado: 'ok' });
});

test('solo autoriza por CORS el origen de la PWA', async () => {
  const respuesta = await fetch(`${url}/api/salud`, { headers: { Origin: 'https://otro.ejemplo' } });
  expect(respuesta.headers.get('access-control-allow-origin')).toBe('http://localhost:5173');
});

test('publica la documentación OpenAPI', async () => {
  const documento = await (await fetch(`${url}/api/docs-json`)).json();
  expect(Object.keys(documento.paths)).toContain('/api/salud');
});

test('se conecta a su propia base', async () => {
  const { rows } = await app.get<Base>(BASE).execute(sql`select current_database() as nombre`);
  expect(rows).toEqual([{ nombre: 'instrumentos_pruebas' }]);
});
