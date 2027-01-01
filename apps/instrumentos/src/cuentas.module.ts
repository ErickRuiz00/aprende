import { Module } from '@nestjs/common';
import { Cuentas } from './aplicacion/cuentas/cuentas.js';
import type { Correo, Reloj, Sesiones } from './aplicacion/cuentas/puertos.js';
import { BASE, type Base } from './infraestructura/base.module.js';
import { variable } from './infraestructura/configuracion.js';
import { CifradorArgon2 } from './infraestructura/cuentas/cifrador-argon2.js';
import { CorreoConsola } from './infraestructura/cuentas/correo-consola.js';
import { InvestigadoresPostgres } from './infraestructura/cuentas/investigadores-postgres.js';
import { SesionesJwt } from './infraestructura/cuentas/sesiones-jwt.js';
import { CuentasController } from './interfaces/cuentas/cuentas.controller.js';
import { SESIONES, SesionGuard } from './interfaces/cuentas/sesion.guard.js';

export const RELOJ = Symbol('RELOJ');
export const CORREO = Symbol('CORREO');

@Module({
  controllers: [CuentasController],
  providers: [
    { provide: RELOJ, useValue: { ahora: () => new Date() } satisfies Reloj },
    { provide: CORREO, useFactory: () => new CorreoConsola(variable('ORIGEN_PWA')) },
    { provide: SESIONES, useFactory: (reloj: Reloj) => new SesionesJwt(variable('CLAVE_PRIVADA_JWT'), reloj), inject: [RELOJ] },
    {
      provide: Cuentas,
      useFactory: (base: Base, correo: Correo, sesiones: Sesiones, reloj: Reloj) =>
        new Cuentas(new InvestigadoresPostgres(base), new CifradorArgon2(), correo, sesiones, reloj),
      inject: [BASE, CORREO, SESIONES, RELOJ],
    },
    SesionGuard,
  ],
  exports: [RELOJ, SESIONES, SesionGuard],
})
export class CuentasModule {}
