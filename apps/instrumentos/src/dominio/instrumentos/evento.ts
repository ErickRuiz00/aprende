/** Registro de lo ocurrido con un instrumento (F5). Nunca se edita ni se borra (RN-38). */
export interface Evento {
  id: string;
  instrumentoId: string;
  tipo: 'InstrumentoCreado' | 'InstrumentoEditado' | 'InstrumentoDescartado';
  actorId: string;
  fecha: Date;
  /** Datos mínimos, sin contraseñas, tokens ni datos de participantes. */
  datos: Record<string, string>;
}
