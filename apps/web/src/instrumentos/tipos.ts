import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { useApiConSesion } from '../useApi';

export type Estado = 'Borrador' | 'EnRevision' | 'Aprobado' | 'Publicado';
export type Tipo = 'OpcionMultiple' | 'PorRangos' | 'Abierta';

export interface Resumen {
  id: string;
  titulo: string;
  estado: Estado;
  totalPreguntas: number;
  fechaEdicion: string;
}

export interface Pregunta {
  id: string;
  tipo: Tipo;
  enunciado: string;
  obligatoria: boolean;
  opciones?: { id: string; texto: string; valor: number }[];
  rangos?: { id: string; etiqueta: string; inferior: number | null; superior: number | null }[];
  avisos: string[];
}

export interface Instrumento {
  id: string;
  titulo: string;
  descripcion: string | null;
  instrucciones: string | null;
  constructo: string | null;
  poblacionObjetivo: string | null;
  usoPrevisto: string | null;
  limitaciones: string | null;
  estado: Estado;
  preguntas: Pregunta[];
  /** Lo que impide enviarlo a revisión. */
  pendientes: string[];
  /** Recomendaciones que no impiden enviarlo. */
  avisos: string[];
}

export const NOMBRE_DE_TIPO: Record<Tipo, string> = { OpcionMultiple: 'Opción múltiple', PorRangos: 'Por rangos', Abierta: 'Abierta' };

export const dosCifras = (n: number) => String(n).padStart(2, '0');
export const contarPreguntas = (n: number) => `${n} ${n === 1 ? 'pregunta' : 'preguntas'}`;

/** Carga el instrumento de la ruta. */
export function useInstrumento() {
  const { id } = useParams();
  const pedir = useApiConSesion();
  const [instrumento, setInstrumento] = useState<Instrumento>();
  const [error, setError] = useState('');
  useEffect(() => {
    pedir<Instrumento>('GET', `/instrumentos/${id}`).then(setInstrumento, (e: Error) => setError(e.message));
  }, [id]);
  return { instrumento, setInstrumento, error, pedir };
}
