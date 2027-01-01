import { generateKeyPairSync } from 'node:crypto';
import { defineConfig } from 'vitest/config';

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });

// Las pruebas de integración usan PostgreSQL real (npm run bases), en una base aparte de la de desarrollo.
export default defineConfig({
  test: {
    include: ['test/**/*.test.ts', 'src/**/*.test.ts'],
    fileParallelism: false, // Las pruebas de integración comparten la base y la vacían.
    globalSetup: 'test/preparar-base.ts',
    env: {
      DATABASE_URL: 'postgres://instrumentos:local@127.0.0.1:5433/instrumentos_pruebas',
      ORIGEN_PWA: 'http://localhost:5173',
      CLAVE_PRIVADA_JWT: Buffer.from(privateKey.export({ type: 'pkcs8', format: 'pem' })).toString('base64'),
    },
  },
});
