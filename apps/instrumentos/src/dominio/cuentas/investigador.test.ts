import { describe, expect, test } from 'vitest';
import * as reglas from './investigador.js';
import type { Investigador } from './investigador.js';

const ahora = new Date('2027-02-03T12:00:00Z');
const despues = (ms: number) => new Date(ahora.getTime() + ms);
const HORA = 3_600_000;

const pendiente: Investigador = {
  id: '1',
  correo: 'ana@universidad.mx',
  nombre: 'Ana',
  institucion: 'IPN',
  contrasenaHash: 'viejo',
  estaVerificado: false,
  enlaceVerificacion: reglas.crearEnlace('v', ahora, reglas.VIGENCIA_VERIFICACION),
  enlaceRecuperacion: null,
};
const verificado: Investigador = { ...pendiente, estaVerificado: true, enlaceVerificacion: null };

describe('contraseña', () => {
  test.each(['Abcdefg1', 'Ñandúes9'])('acepta %s', (c) => {
    expect(() => reglas.validarContrasenaNueva(c, c)).not.toThrow();
  });
  test.each(['Abcdef1', 'abcdefg1', 'ABCDEFG1', 'Abcdefgh', ''])('rechaza «%s»', (c) => {
    expect(() => reglas.validarContrasenaNueva(c, c)).toThrow('mínimo 8 caracteres');
  });
  test('rechaza una confirmación distinta', () => {
    expect(() => reglas.validarContrasenaNueva('Abcdefg1', 'Abcdefg2')).toThrow('no coincide');
  });
});

test('RN-01: el correo no distingue mayúsculas ni espacios', () => {
  expect(reglas.normalizarCorreo(' Ana@Universidad.MX ')).toBe('ana@universidad.mx');
});

describe('RN-03: enlaces', () => {
  test('la verificación vale hasta antes de las 24 horas y consume el enlace', () => {
    expect(reglas.verificar(pendiente, despues(24 * HORA - 1))).toMatchObject({ estaVerificado: true, enlaceVerificacion: null });
    expect(() => reglas.verificar(pendiente, despues(24 * HORA))).toThrow('expiró');
  });
  test('un enlace usado no vuelve a servir', () => {
    expect(() => reglas.verificar(verificado, ahora)).toThrow('no es válido');
  });
  test('la recuperación vale hasta antes de 1 hora y consume el enlace', () => {
    const con = reglas.solicitarRecuperacion(verificado, reglas.crearEnlace('r', ahora, reglas.VIGENCIA_RECUPERACION));
    expect(reglas.restablecerContrasena(con, 'nuevo', despues(HORA - 1))).toMatchObject({ contrasenaHash: 'nuevo', enlaceRecuperacion: null });
    expect(() => reglas.restablecerContrasena(con, 'nuevo', despues(HORA))).toThrow('expiró');
  });
  test('una cuenta pendiente no puede recuperar su contraseña', () => {
    expect(reglas.solicitarRecuperacion(pendiente, reglas.crearEnlace('r', ahora, HORA))).toBe(pendiente);
  });
});

describe('perfil', () => {
  test('sin cambios devuelve el mismo objeto', () => {
    expect(reglas.editarPerfil(verificado, { nombre: 'Ana', institucion: 'IPN' })).toBe(verificado);
    expect(reglas.editarPerfil(verificado, {})).toBe(verificado);
  });
  test('la institución es opcional y puede quitarse', () => {
    expect(reglas.editarPerfil(verificado, { institucion: '' })).toMatchObject({ nombre: 'Ana', institucion: null });
  });
});
