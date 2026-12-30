import { createHash, randomBytes, randomUUID } from 'node:crypto';
import * as reglas from '../../dominio/cuentas/investigador.js';
import type { Investigador } from '../../dominio/cuentas/investigador.js';
import { ErrorDeNegocio } from '../../dominio/error.js';
import type { Cifrador, Correo, Investigadores, Reloj, Sesiones } from './puertos.js';

const resumir = (codigo: string) => createHash('sha256').update(codigo).digest('hex');

function nuevoCodigo() {
  const codigo = randomBytes(32).toString('base64url');
  return { codigo, hash: resumir(codigo) };
}

export interface DatosDeRegistro {
  correo: string;
  nombre: string;
  institucion?: string;
  contrasena: string;
  confirmacion: string;
}

/** Casos de uso de cuentas (HU01 a HU07), aislados del resto del servicio (RNF-16). */
export class Cuentas {
  private hashFicticio?: Promise<string>;

  constructor(
    private readonly investigadores: Investigadores,
    private readonly cifrador: Cifrador,
    private readonly correo: Correo,
    private readonly sesiones: Sesiones,
    private readonly reloj: Reloj,
  ) {}

  async registrar(datos: DatosDeRegistro): Promise<void> {
    reglas.validarContrasenaNueva(datos.contrasena, datos.confirmacion);
    const correo = reglas.normalizarCorreo(datos.correo);
    const { codigo, hash } = nuevoCodigo();
    const registrado = await this.investigadores.registrar({
      id: randomUUID(),
      correo,
      nombre: datos.nombre,
      institucion: datos.institucion || null,
      contrasenaHash: await this.cifrador.cifrar(datos.contrasena),
      estaVerificado: false,
      enlaceVerificacion: reglas.crearEnlace(hash, this.reloj.ahora(), reglas.VIGENCIA_VERIFICACION),
      enlaceRecuperacion: null,
    });
    if (!registrado) throw new ErrorDeNegocio('conflicto', 'Ese correo ya está registrado.');
    await this.correo.enviarVerificacion(correo, codigo);
  }

  async verificar(codigo: string): Promise<Investigador> {
    const verificado = await this.investigadores.modificar({ enlaceVerificacion: resumir(codigo) }, (actual) =>
      reglas.verificar(actual, this.reloj.ahora()),
    );
    if (!verificado) throw new ErrorDeNegocio('noExiste', 'El enlace no es válido.');
    return verificado;
  }

  async iniciarSesion(correo: string, contrasena: string): Promise<string> {
    const investigador = await this.investigadores.buscar({ correo: reglas.normalizarCorreo(correo) });
    // Sin cuenta también se compara un hash, para que el tiempo de respuesta no revele qué correos existen.
    const hash = investigador?.contrasenaHash ?? (await (this.hashFicticio ??= this.cifrador.cifrar(randomUUID())));
    const coincide = await this.cifrador.coincide(hash, contrasena);
    if (!investigador || !coincide) throw new ErrorDeNegocio('credenciales', 'El correo o la contraseña son incorrectos.');
    if (!investigador.estaVerificado) throw new ErrorDeNegocio('permiso', 'Verifica tu correo antes de iniciar sesión.');
    return this.sesiones.emitir(investigador.id);
  }

  /** Nunca indica si el correo existe; por eso tampoco espera el envío ni informa si falla. */
  async solicitarRecuperacion(correoEscrito: string): Promise<void> {
    const correo = reglas.normalizarCorreo(correoEscrito);
    const { codigo, hash } = nuevoCodigo();
    const enlace = reglas.crearEnlace(hash, this.reloj.ahora(), reglas.VIGENCIA_RECUPERACION);
    const investigador = await this.investigadores.modificar({ correo }, (actual) => reglas.solicitarRecuperacion(actual, enlace));
    if (!investigador?.estaVerificado) return;
    this.correo.enviarRecuperacion(correo, codigo).catch((error) => console.error('No se envió la recuperación:', error));
  }

  async restablecerContrasena(codigo: string, contrasena: string, confirmacion: string): Promise<void> {
    reglas.validarContrasenaNueva(contrasena, confirmacion);
    const contrasenaHash = await this.cifrador.cifrar(contrasena);
    const investigador = await this.investigadores.modificar({ enlaceRecuperacion: resumir(codigo) }, (actual) =>
      reglas.restablecerContrasena(actual, contrasenaHash, this.reloj.ahora()),
    );
    if (!investigador) throw new ErrorDeNegocio('noExiste', 'El enlace no es válido.');
  }

  async cambiarContrasena(id: string, actual: string, contrasena: string, confirmacion: string): Promise<void> {
    const investigador = await this.consultarPerfil(id);
    if (!(await this.cifrador.coincide(investigador.contrasenaHash, actual))) {
      throw new ErrorDeNegocio('datos', 'La contraseña actual no es correcta.');
    }
    reglas.validarContrasenaNueva(contrasena, confirmacion);
    const contrasenaHash = await this.cifrador.cifrar(contrasena);
    await this.investigadores.modificar({ id }, (vigente) => reglas.cambiarContrasena(vigente, contrasenaHash));
  }

  async consultarPerfil(id: string): Promise<Investigador> {
    return existente(await this.investigadores.buscar({ id }));
  }

  async editarPerfil(id: string, cambios: { nombre?: string; institucion?: string }): Promise<Investigador> {
    return existente(await this.investigadores.modificar({ id }, (actual) => reglas.editarPerfil(actual, cambios)));
  }
}

function existente(investigador: Investigador | undefined): Investigador {
  if (!investigador) throw new ErrorDeNegocio('noExiste', 'La cuenta no existe.');
  return investigador;
}
