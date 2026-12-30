import type { Investigador } from '../../dominio/cuentas/investigador.js';

export interface Reloj {
  ahora(): Date;
}

export type ClaveDeInvestigador =
  | { id: string }
  | { correo: string }
  | { enlaceVerificacion: string }
  | { enlaceRecuperacion: string };

export interface Investigadores {
  /** Crea la cuenta pendiente o reemplaza una sin verificar. Devuelve false si el correo ya está verificado. */
  registrar(investigador: Investigador): Promise<boolean>;
  buscar(clave: ClaveDeInvestigador): Promise<Investigador | undefined>;
  /** Busca, aplica el cambio y guarda sin que otra solicitud intervenga: así un enlace se usa una sola vez. */
  modificar(clave: ClaveDeInvestigador, cambio: (actual: Investigador) => Investigador): Promise<Investigador | undefined>;
}

export interface Cifrador {
  cifrar(contrasena: string): Promise<string>;
  coincide(hash: string, contrasena: string): Promise<boolean>;
}

export interface Correo {
  enviarVerificacion(correo: string, codigo: string): Promise<void>;
  enviarRecuperacion(correo: string, codigo: string): Promise<void>;
}

export interface Sesiones {
  emitir(investigadorId: string): Promise<string>;
  /** Devuelve el identificador del investigador, o undefined si el token no es válido o venció. */
  leer(token: string): Promise<string | undefined>;
}
