import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configurar } from './configurar.js';
import { variable } from './infraestructura/configuracion.js';

const app = await NestFactory.create(AppModule);
configurar(app);
await app.listen(variable('PORT'));
