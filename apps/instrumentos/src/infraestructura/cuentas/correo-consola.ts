import type { Correo } from '../../aplicacion/cuentas/puertos.js';

/** Solo para desarrollo: muestra los enlaces en la consola. Falta el adaptador de Brevo para producción. */
export class CorreoConsola implements Correo {
  constructor(private readonly origenPwa: string) {
    if (process.env.NODE_ENV === 'production') throw new Error('Falta configurar el servicio de correo para producción');
  }
  // El código va tras «#» para que el navegador no lo envíe a ningún servidor al abrir el enlace.
  async enviarVerificacion(correo: string, codigo: string) {
    console.log(`\n[correo] Para ${correo}: verifica tu cuenta (24 horas)\n${this.origenPwa}/verificar-correo#${codigo}\n`);
  }
  async enviarRecuperacion(correo: string, codigo: string) {
    console.log(`\n[correo] Para ${correo}: crea una contraseña nueva (1 hora)\n${this.origenPwa}/restablecer-contrasena#${codigo}\n`);
  }
}
