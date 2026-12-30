// Genera la clave privada RS256 como línea para .env. Uso: npm run clave -w instrumentos
import { generateKeyPairSync } from 'node:crypto';

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const pem = privateKey.export({ type: 'pkcs8', format: 'pem' });
console.log(`CLAVE_PRIVADA_JWT=${Buffer.from(pem).toString('base64')}`);
