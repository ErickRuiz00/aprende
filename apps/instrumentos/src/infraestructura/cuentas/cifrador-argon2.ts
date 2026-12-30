import argon2 from 'argon2';
import type { Cifrador } from '../../aplicacion/cuentas/puertos.js';

// Parámetros mínimos de OWASP para argon2id (19 MiB): caben en los 512 MB de Render.
const OPCIONES = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

export class CifradorArgon2 implements Cifrador {
  cifrar(contrasena: string) {
    return argon2.hash(contrasena, OPCIONES);
  }
  coincide(hash: string, contrasena: string) {
    return argon2.verify(hash, contrasena);
  }
}
