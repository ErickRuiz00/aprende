import { Module } from '@nestjs/common';
import { BaseModule } from './infraestructura/base.module.js';
import { SaludController } from './interfaces/salud.controller.js';

@Module({
  imports: [BaseModule],
  controllers: [SaludController],
})
export class AppModule {}
