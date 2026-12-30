import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { variable } from './infraestructura/configuracion.js';
import { ErrorDeNegocioFilter } from './interfaces/error.filter.js';

/** Configuración común al servicio en marcha y a las pruebas. */
export function configurar(app: INestApplication) {
  app.setGlobalPrefix('api');
  app.enableCors({ origin: variable('ORIGEN_PWA') });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, stopAtFirstError: true }));
  app.useGlobalFilters(new ErrorDeNegocioFilter(app.get(HttpAdapterHost).httpAdapter));
  app.enableShutdownHooks();

  const documento = new DocumentBuilder().setTitle('Servicio de instrumentos').addBearerAuth().build();
  SwaggerModule.setup('api/docs', app, () => SwaggerModule.createDocument(app, documento));
}
