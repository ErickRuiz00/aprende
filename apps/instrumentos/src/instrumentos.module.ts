import { Module } from '@nestjs/common';
import type { Reloj } from './aplicacion/cuentas/puertos.js';
import { Instrumentos } from './aplicacion/instrumentos/instrumentos.js';
import { CuentasModule, RELOJ } from './cuentas.module.js';
import { BASE, type Base } from './infraestructura/base.module.js';
import { InstrumentosPostgres } from './infraestructura/instrumentos/instrumentos-postgres.js';
import { InstrumentosController } from './interfaces/instrumentos/instrumentos.controller.js';

@Module({
  imports: [CuentasModule],
  controllers: [InstrumentosController],
  providers: [
    {
      provide: Instrumentos,
      useFactory: (base: Base, reloj: Reloj) => new Instrumentos(new InstrumentosPostgres(base), reloj),
      inject: [BASE, RELOJ],
    },
  ],
})
export class InstrumentosModule {}
