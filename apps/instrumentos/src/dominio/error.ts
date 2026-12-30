export type TipoDeError = 'datos' | 'credenciales' | 'permiso' | 'noExiste' | 'conflicto';

/** Incumplimiento de una regla. La capa de interfaces lo traduce a un código HTTP. */
export class ErrorDeNegocio extends Error {
  constructor(
    readonly tipo: TipoDeError,
    readonly detalle: string | string[],
  ) {
    super(String(detalle));
  }
}
