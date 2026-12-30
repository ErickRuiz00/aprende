import { eq } from 'drizzle-orm';
import type { ClaveDeInvestigador, Investigadores } from '../../aplicacion/cuentas/puertos.js';
import type { Enlace, Investigador } from '../../dominio/cuentas/investigador.js';
import type { Base } from '../base.module.js';
import { investigador as tabla } from '../esquema.js';

type Fila = typeof tabla.$inferSelect;

const enlace = (hash: string | null, expiraEn: Date | null): Enlace | null => (hash && expiraEn ? { hash, expiraEn } : null);

const aDominio = (f: Fila): Investigador => ({
  id: f.id,
  correo: f.correo,
  nombre: f.nombre,
  institucion: f.institucion,
  contrasenaHash: f.contrasenaHash,
  estaVerificado: f.estaVerificado,
  enlaceVerificacion: enlace(f.enlaceVerificacionHash, f.enlaceVerificacionExpiraEn),
  enlaceRecuperacion: enlace(f.enlaceRecuperacionHash, f.enlaceRecuperacionExpiraEn),
});

/** El correo y el id no se incluyen: nunca se actualizan (RN-01). */
const datosEditables = (i: Investigador) => ({
  nombre: i.nombre,
  institucion: i.institucion,
  contrasenaHash: i.contrasenaHash,
  estaVerificado: i.estaVerificado,
  enlaceVerificacionHash: i.enlaceVerificacion?.hash ?? null,
  enlaceVerificacionExpiraEn: i.enlaceVerificacion?.expiraEn ?? null,
  enlaceRecuperacionHash: i.enlaceRecuperacion?.hash ?? null,
  enlaceRecuperacionExpiraEn: i.enlaceRecuperacion?.expiraEn ?? null,
});

function condicion(clave: ClaveDeInvestigador) {
  if ('id' in clave) return eq(tabla.id, clave.id);
  if ('correo' in clave) return eq(tabla.correo, clave.correo);
  if ('enlaceVerificacion' in clave) return eq(tabla.enlaceVerificacionHash, clave.enlaceVerificacion);
  return eq(tabla.enlaceRecuperacionHash, clave.enlaceRecuperacion);
}

export class InvestigadoresPostgres implements Investigadores {
  constructor(private readonly base: Base) {}

  async registrar(nuevo: Investigador): Promise<boolean> {
    const filas = await this.base
      .insert(tabla)
      .values({ id: nuevo.id, correo: nuevo.correo, ...datosEditables(nuevo) })
      .onConflictDoUpdate({ target: tabla.correo, set: datosEditables(nuevo), setWhere: eq(tabla.estaVerificado, false) })
      .returning({ id: tabla.id });
    return filas.length > 0;
  }

  async buscar(clave: ClaveDeInvestigador): Promise<Investigador | undefined> {
    const [fila] = await this.base.select().from(tabla).where(condicion(clave));
    return fila && aDominio(fila);
  }

  modificar(clave: ClaveDeInvestigador, cambio: (actual: Investigador) => Investigador): Promise<Investigador | undefined> {
    return this.base.transaction(async (tx) => {
      const [fila] = await tx.select().from(tabla).where(condicion(clave)).for('update');
      if (!fila) return undefined;
      const actual = aDominio(fila);
      const nuevo = cambio(actual);
      if (nuevo !== actual) await tx.update(tabla).set(datosEditables(nuevo)).where(eq(tabla.id, actual.id));
      return nuevo;
    });
  }
}
