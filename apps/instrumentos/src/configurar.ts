import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { variable } from './infraestructura/configuracion.js';

/** Configuración común al servicio en marcha y a las pruebas. */
export function configurar(app: INestApplication) {
  app.setGlobalPrefix('api');
  app.enableCors({ origin: variable('ORIGEN_PWA') });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableShutdownHooks();

  const documento = new DocumentBuilder().setTitle('Servicio de instrumentos').build();
  SwaggerModule.setup('api/docs', app, () => SwaggerModule.createDocument(app, documento));
}
