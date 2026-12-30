import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configurar } from './configurar.js';
import { BASE } from './infraestructura/base.module.js';
import { variable } from './infraestructura/configuracion.js';
import { migrar } from './infraestructura/migrar.js';

const app = await NestFactory.create(AppModule);
configurar(app);
await migrar(app.get(BASE));
await app.listen(variable('PORT'));
