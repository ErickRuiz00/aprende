import { randomUUID } from 'node:crypto';
import { ErrorDeNegocio } from '../../dominio/error.js';
import type { Evento } from '../../dominio/instrumentos/evento.js';
import * as reglas from '../../dominio/instrumentos/instrumento.js';
import type { Cambios, Instrumento } from '../../dominio/instrumentos/instrumento.js';
import { crearPregunta, type DatosDePregunta } from '../../dominio/instrumentos/pregunta.js';
import type { Reloj } from '../cuentas/puertos.js';
import type { RepositorioDeInstrumentos, ResumenDeInstrumento } from './puertos.js';

/** Casos de uso de diseño de instrumentos (HU08 a HU14). */
export class Instrumentos {
  constructor(
    private readonly repositorio: RepositorioDeInstrumentos,
    private readonly reloj: Reloj,
  ) {}

  listar(actorId: string): Promise<ResumenDeInstrumento[]> {
    return this.repositorio.listarDe(actorId);
  }

  async consultar(id: string, actorId: string): Promise<Instrumento> {
    const instrumento = existente(await this.repositorio.buscar(id));
    reglas.exigirDueno(instrumento, actorId);
    return instrumento;
  }

  async crear(actorId: string, datos: Cambios): Promise<Instrumento> {
    const instrumento = reglas.crearInstrumento(randomUUID(), actorId, datos, this.reloj.ahora());
    await this.repositorio.crear(instrumento, this.evento('InstrumentoCreado', instrumento, actorId, { titulo: instrumento.titulo }));
    return instrumento;
  }

  editarDatos(id: string, actorId: string, cambios: Cambios): Promise<Instrumento> {
    return this.editar(id, actorId, 'Datos', (actual) => reglas.editarDatos(actual, cambios));
  }

  agregarPregunta(id: string, actorId: string, datos: DatosDePregunta): Promise<Instrumento> {
    return this.editar(id, actorId, 'PreguntaAgregada', (actual) =>
      reglas.agregarPregunta(actual, crearPregunta(randomUUID(), datos, randomUUID)),
    );
  }

  editarPregunta(id: string, actorId: string, preguntaId: string, datos: DatosDePregunta): Promise<Instrumento> {
    return this.editar(id, actorId, 'PreguntaEditada', (actual) =>
      reglas.reemplazarPregunta(actual, crearPregunta(preguntaId, datos, randomUUID)),
    );
  }

  eliminarPregunta(id: string, actorId: string, preguntaId: string): Promise<Instrumento> {
    return this.editar(id, actorId, 'PreguntaEliminada', (actual) => reglas.eliminarPregunta(actual, preguntaId));
  }

  duplicarPregunta(id: string, actorId: string, preguntaId: string): Promise<Instrumento> {
    return this.editar(id, actorId, 'PreguntaDuplicada', (actual) => reglas.duplicarPregunta(actual, preguntaId, randomUUID));
  }

  moverPregunta(id: string, actorId: string, preguntaId: string, posicion: number): Promise<Instrumento> {
    return this.editar(id, actorId, 'PreguntaReordenada', (actual) => reglas.moverPregunta(actual, preguntaId, posicion));
  }

  /** Borra el instrumento y su contenido. Conserva su registro de eventos (RN-38). */
  async descartar(id: string, actorId: string): Promise<void> {
    const existia = await this.repositorio.modificar(id, (actual) => {
      reglas.exigirDescarte(actual, actorId);
      return { instrumento: null, evento: this.evento('InstrumentoDescartado', actual, actorId, { titulo: actual.titulo }) };
    });
    if (!existia) existente(undefined);
  }

  private async editar(id: string, actorId: string, cambio: string, aplicar: (actual: Instrumento) => Instrumento): Promise<Instrumento> {
    let resultado: Instrumento | undefined;
    await this.repositorio.modificar(id, (actual) => {
      reglas.exigirEdicion(actual, actorId);
      resultado = aplicar(actual);
      if (resultado === actual) return undefined;
      return { instrumento: resultado, evento: this.evento('InstrumentoEditado', actual, actorId, { cambio }) };
    });
    return existente(resultado);
  }

  private evento(tipo: Evento['tipo'], { id }: Instrumento, actorId: string, datos: Evento['datos']): Evento {
    return { id: randomUUID(), instrumentoId: id, tipo, actorId, fecha: this.reloj.ahora(), datos };
  }
}

function existente(instrumento: Instrumento | undefined): Instrumento {
  if (!instrumento) throw new ErrorDeNegocio('noExiste', 'El instrumento no existe.');
  return instrumento;
}
