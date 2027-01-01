import type { Evento } from '../../dominio/instrumentos/evento.js';
import type { Estado, Instrumento } from '../../dominio/instrumentos/instrumento.js';

export interface ResumenDeInstrumento {
  id: string;
  titulo: string;
  estado: Estado;
  totalPreguntas: number;
  /** Fecha del último evento registrado. */
  fechaEdicion: Date;
}

/** Resultado de un caso de uso. Con instrumento nulo, se elimina. */
export interface Cambio {
  instrumento: Instrumento | null;
  evento: Evento;
}

export interface RepositorioDeInstrumentos {
  crear(instrumento: Instrumento, evento: Evento): Promise<void>;
  /** Del más reciente al más antiguo. */
  listarDe(duenoId: string): Promise<ResumenDeInstrumento[]>;
  buscar(id: string): Promise<Instrumento | undefined>;
  /**
   * Busca, aplica el cambio y lo guarda junto con su evento, sin que otra solicitud intervenga.
   * Si `cambio` devuelve undefined no se guarda nada. Devuelve false si el instrumento no existe.
   */
  modificar(id: string, cambio: (actual: Instrumento) => Cambio | undefined): Promise<boolean>;
}
