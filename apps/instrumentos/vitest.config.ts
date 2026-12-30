import { defineConfig } from 'vitest/config';

// Las pruebas de integración usan PostgreSQL real (npm run bases).
export default defineConfig({
  test: {
    include: ['test/**/*.test.ts', 'src/**/*.test.ts'],
    env: {
      DATABASE_URL: 'postgres://instrumentos:local@127.0.0.1:5433/instrumentos',
      ORIGEN_PWA: 'http://localhost:5173',
    },
  },
});
