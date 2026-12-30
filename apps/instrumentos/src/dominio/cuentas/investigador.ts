import { ErrorDeNegocio } from '../error.js';

const HORA = 60 * 60 * 1000;
export const VIGENCIA_VERIFICACION = 24 * HORA; // RN-03
export const VIGENCIA_RECUPERACION = 1 * HORA; // RN-03

/** Enlace de un solo uso. Solo se conserva el hash de su código (RNF-06). */
export interface Enlace {
  hash: string;
  expiraEn: Date;
}

export interface Investigador {
  id: string;
  correo: string;
  nombre: string;
  institucion: string | null;
  contrasenaHash: string;
  estaVerificado: boolean;
  enlaceVerificacion: Enlace | null;
  enlaceRecuperacion: Enlace | null;
}

/** RN-01: el correo es único, sin distinguir mayúsculas. */
export const normalizarCorreo = (correo: string) => correo.trim().toLowerCase();

export function validarContrasenaNueva(contrasena: string, confirmacion: string) {
  const errores: string[] = [];
  const cumple = contrasena.length >= 8 && /\p{Lu}/u.test(contrasena) && /\p{Ll}/u.test(contrasena) && /\d/.test(contrasena);
  if (!cumple) errores.push('La contraseña debe tener mínimo 8 caracteres, con una mayúscula, una minúscula y un número.');
  if (contrasena !== confirmacion) errores.push('La confirmación no coincide con la contraseña.');
  if (errores.length > 0) throw new ErrorDeNegocio('datos', errores);
}

export const crearEnlace = (hash: string, ahora: Date, vigencia: number): Enlace => ({
  hash,
  expiraEn: new Date(ahora.getTime() + vigencia),
});

function comprobarVigencia(enlace: Enlace | null, ahora: Date) {
  if (!enlace) throw new ErrorDeNegocio('noExiste', 'El enlace no es válido.');
  if (ahora >= enlace.expiraEn) throw new ErrorDeNegocio('noExiste', 'El enlace expiró.');
}

/** RN-02 y RN-03: activa la cuenta y consume el enlace. */
export function verificar(investigador: Investigador, ahora: Date): Investigador {
  comprobarVigencia(investigador.enlaceVerificacion, ahora);
  return { ...investigador, estaVerificado: true, enlaceVerificacion: null };
}

/** Solo una cuenta verificada puede recuperar su contraseña. El enlace nuevo reemplaza al anterior. */
export const solicitarRecuperacion = (investigador: Investigador, enlace: Enlace): Investigador =>
  investigador.estaVerificado ? { ...investigador, enlaceRecuperacion: enlace } : investigador;

export function restablecerContrasena(investigador: Investigador, contrasenaHash: string, ahora: Date): Investigador {
  comprobarVigencia(investigador.enlaceRecuperacion, ahora);
  return cambiarContrasena(investigador, contrasenaHash);
}

/** Cambiar la contraseña también anula un enlace de recuperación pendiente. */
export const cambiarContrasena = (investigador: Investigador, contrasenaHash: string): Investigador => ({
  ...investigador,
  contrasenaHash,
  enlaceRecuperacion: null,
});

/** RF-06: el correo no forma parte de los datos editables (RN-01). Sin cambios, devuelve el mismo objeto. */
export function editarPerfil(investigador: Investigador, cambios: { nombre?: string; institucion?: string }): Investigador {
  const nombre = cambios.nombre ?? investigador.nombre;
  const institucion = cambios.institucion === undefined ? investigador.institucion : cambios.institucion || null;
  if (nombre === investigador.nombre && institucion === investigador.institucion) return investigador;
  return { ...investigador, nombre, institucion };
}
