import { Global, Inject, Module, type OnApplicationShutdown } from '@nestjs/common';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { variable } from './configuracion.js';

export const BASE = Symbol('BASE');
export type Base = NodePgDatabase & { $client: pg.Pool };

@Global()
@Module({
  providers: [
    {
      provide: BASE,
      useFactory: (): Base => {
        const conexiones = new pg.Pool({ connectionString: variable('DATABASE_URL') });
        // Neon cierra las conexiones inactivas; sin este manejador, eso tiraría el proceso.
        conexiones.on('error', (error) => console.error('Conexión inactiva cerrada:', error.message));
        return drizzle({ client: conexiones });
      },
    },
  ],
  exports: [BASE],
})
export class BaseModule implements OnApplicationShutdown {
  constructor(@Inject(BASE) private readonly base: Base) {}

  async onApplicationShutdown() {
    await this.base.$client.end();
  }
}
