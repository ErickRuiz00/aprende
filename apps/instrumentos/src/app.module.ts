import { Module } from '@nestjs/common';
import { CuentasModule } from './cuentas.module.js';
import { BaseModule } from './infraestructura/base.module.js';
import { InstrumentosModule } from './instrumentos.module.js';
import { SaludController } from './interfaces/salud.controller.js';

@Module({
  imports: [BaseModule, CuentasModule, InstrumentosModule],
  controllers: [SaludController],
})
export class AppModule {}
