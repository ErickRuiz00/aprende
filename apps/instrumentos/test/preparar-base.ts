import pg from 'pg';

/** Crea desde cero la base de pruebas. */
export default async function preparar() {
  const cliente = new pg.Client({ connectionString: 'postgres://instrumentos:local@127.0.0.1:5433/instrumentos' });
  await cliente.connect();
  await cliente.query('drop database if exists instrumentos_pruebas with (force)');
  await cliente.query('create database instrumentos_pruebas');
  await cliente.end();
}
