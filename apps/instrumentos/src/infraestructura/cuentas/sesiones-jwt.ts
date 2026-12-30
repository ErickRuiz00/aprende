import { createPrivateKey, createPublicKey, type KeyObject } from 'node:crypto';
import { jwtVerify, SignJWT } from 'jose';
import type { Reloj, Sesiones } from '../../aplicacion/cuentas/puertos.js';

const VIGENCIA = 4 * 60 * 60; // segundos

/** Token RS256 de 4 horas con sub, iat y exp. La clave es un PEM en base64, para que quepa en una variable de entorno. */
export class SesionesJwt implements Sesiones {
  private readonly privada: KeyObject;
  private readonly publica: KeyObject;

  constructor(
    clavePrivada: string,
    private readonly reloj: Reloj,
  ) {
    this.privada = createPrivateKey(Buffer.from(clavePrivada, 'base64'));
    this.publica = createPublicKey(this.privada);
  }

  emitir(investigadorId: string) {
    const ahora = Math.floor(this.reloj.ahora().getTime() / 1000);
    return new SignJWT()
      .setProtectedHeader({ alg: 'RS256' })
      .setSubject(investigadorId)
      .setIssuedAt(ahora)
      .setExpirationTime(ahora + VIGENCIA)
      .sign(this.privada);
  }

  async leer(token: string) {
    try {
      const { payload } = await jwtVerify(token, this.publica, {
        algorithms: ['RS256'],
        requiredClaims: ['sub', 'exp'],
        currentDate: this.reloj.ahora(),
      });
      return payload.sub;
    } catch {
      return undefined;
    }
  }
}
