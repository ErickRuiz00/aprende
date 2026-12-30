import { beforeEach, describe, expect, test } from 'vitest';
import type { Investigador } from '../../dominio/cuentas/investigador.js';
import { Cuentas } from './cuentas.js';
import type { ClaveDeInvestigador, Investigadores } from './puertos.js';

const HORA = 3_600_000;
const datos = { correo: 'Ana@Universidad.mx', nombre: 'Ana', contrasena: 'Abcdefg1', confirmacion: 'Abcdefg1' };

class EnMemoria implements Investigadores {
  filas: Investigador[] = [];
  private posicion(clave: ClaveDeInvestigador) {
    return this.filas.findIndex((i) =>
      'id' in clave ? i.id === clave.id
      : 'correo' in clave ? i.correo === clave.correo
      : 'enlaceVerificacion' in clave ? i.enlaceVerificacion?.hash === clave.enlaceVerificacion
      : i.enlaceRecuperacion?.hash === clave.enlaceRecuperacion);
  }
  async registrar(nuevo: Investigador) {
    const p = this.posicion({ correo: nuevo.correo });
    if (p < 0) this.filas.push(nuevo);
    else if (this.filas[p]!.estaVerificado) return false;
    else this.filas[p] = nuevo;
    return true;
  }
  async buscar(clave: ClaveDeInvestigador) {
    return this.filas[this.posicion(clave)];
  }
  async modificar(clave: ClaveDeInvestigador, cambio: (i: Investigador) => Investigador) {
    const p = this.posicion(clave);
    return p < 0 ? undefined : (this.filas[p] = cambio(this.filas[p]!));
  }
}

let ahora: Date;
let correos: { tipo: string; correo: string; codigo: string }[];
let repositorio: EnMemoria;
let cuentas: Cuentas;
const ultimo = () => correos.at(-1)!.codigo;

beforeEach(() => {
  ahora = new Date('2027-02-03T12:00:00Z');
  correos = [];
  repositorio = new EnMemoria();
  cuentas = new Cuentas(
    repositorio,
    { cifrar: async (c) => `hash:${c}`, coincide: async (h, c) => h === `hash:${c}` },
    {
      enviarVerificacion: async (correo, codigo) => void correos.push({ tipo: 'verificacion', correo, codigo }),
      enviarRecuperacion: async (correo, codigo) => void correos.push({ tipo: 'recuperacion', correo, codigo }),
    },
    { emitir: async (id) => `token:${id}`, leer: async () => undefined },
    { ahora: () => ahora },
  );
});

async function cuentaVerificada() {
  await cuentas.registrar(datos);
  return cuentas.verificar(ultimo());
}

describe('registro y verificación', () => {
  test('crea la cuenta pendiente y no guarda la contraseña ni el código del enlace', async () => {
    await cuentas.registrar(datos);
    expect(repositorio.filas[0]).toMatchObject({ correo: 'ana@universidad.mx', institucion: null, estaVerificado: false });
    expect(repositorio.filas[0]!.enlaceVerificacion!.hash).not.toBe(ultimo());
  });
  test('volver a registrarse sin verificar reemplaza los datos y anula el enlace anterior', async () => {
    await cuentas.registrar(datos);
    const anterior = ultimo();
    await cuentas.registrar({ ...datos, nombre: 'Ana López', contrasena: 'Zyxwvut9', confirmacion: 'Zyxwvut9' });
    await expect(cuentas.verificar(anterior)).rejects.toThrow('no es válido');
    await cuentas.verificar(ultimo());
    await expect(cuentas.iniciarSesion(datos.correo, 'Abcdefg1')).rejects.toThrow('incorrectos');
    await expect(cuentas.iniciarSesion(datos.correo, 'Zyxwvut9')).resolves.toMatch(/^token:/);
  });
  test('rechaza un correo ya verificado, sin enviar otro correo', async () => {
    await cuentaVerificada();
    await expect(cuentas.registrar(datos)).rejects.toMatchObject({ tipo: 'conflicto' });
    expect(correos).toHaveLength(1);
  });
  test('un enlace vencido no activa la cuenta', async () => {
    await cuentas.registrar(datos);
    ahora = new Date(ahora.getTime() + 24 * HORA);
    await expect(cuentas.verificar(ultimo())).rejects.toThrow('expiró');
    expect(repositorio.filas[0]!.estaVerificado).toBe(false);
  });
});

describe('inicio de sesión', () => {
  test('da el mismo error si falla el correo o la contraseña', async () => {
    await cuentaVerificada();
    const a = await cuentas.iniciarSesion('nadie@universidad.mx', 'Abcdefg1').catch((e) => e);
    const b = await cuentas.iniciarSesion(datos.correo, 'otra').catch((e) => e);
    expect([a.tipo, a.message]).toEqual([b.tipo, b.message]);
  });
  test('avisa que falta verificar solo si la contraseña es correcta', async () => {
    await cuentas.registrar(datos);
    await expect(cuentas.iniciarSesion(datos.correo, 'Abcdefg1')).rejects.toMatchObject({ tipo: 'permiso' });
    await expect(cuentas.iniciarSesion(datos.correo, 'otra')).rejects.toMatchObject({ tipo: 'credenciales' });
  });
});

describe('recuperación', () => {
  test('no revela si el correo existe ni si está pendiente', async () => {
    await cuentas.registrar(datos);
    await cuentas.solicitarRecuperacion('nadie@universidad.mx');
    await cuentas.solicitarRecuperacion(datos.correo);
    expect(correos.filter((c) => c.tipo === 'recuperacion')).toHaveLength(0);
  });
  test('una contraseña inválida no gasta el enlace; una válida sí', async () => {
    await cuentaVerificada();
    await cuentas.solicitarRecuperacion(datos.correo);
    const codigo = ultimo();
    await expect(cuentas.restablecerContrasena(codigo, 'corta', 'corta')).rejects.toMatchObject({ tipo: 'datos' });
    await cuentas.restablecerContrasena(codigo, 'Zyxwvut9', 'Zyxwvut9');
    await expect(cuentas.restablecerContrasena(codigo, 'Otraaaa1', 'Otraaaa1')).rejects.toMatchObject({ tipo: 'noExiste' });
    await expect(cuentas.iniciarSesion(datos.correo, 'Zyxwvut9')).resolves.toBeDefined();
  });
  test('el enlace vence a la hora', async () => {
    await cuentaVerificada();
    await cuentas.solicitarRecuperacion(datos.correo);
    ahora = new Date(ahora.getTime() + HORA);
    await expect(cuentas.restablecerContrasena(ultimo(), 'Zyxwvut9', 'Zyxwvut9')).rejects.toThrow('expiró');
  });
});

describe('cambio de contraseña', () => {
  test('exige la contraseña actual', async () => {
    const { id } = await cuentaVerificada();
    await expect(cuentas.cambiarContrasena(id, 'otra', 'Zyxwvut9', 'Zyxwvut9')).rejects.toThrow('actual no es correcta');
    await cuentas.cambiarContrasena(id, 'Abcdefg1', 'Zyxwvut9', 'Zyxwvut9');
    await expect(cuentas.iniciarSesion(datos.correo, 'Zyxwvut9')).resolves.toBeDefined();
  });
});
