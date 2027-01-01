import { useNavigate } from 'react-router';
import { api, ErrorDeApi, sesion } from './api';

/** Llama a la API; si la sesión venció (401), la cierra y lleva a iniciar sesión. */
export function useApiConSesion() {
  const navegar = useNavigate();
  return async <T = void>(metodo: string, ruta: string, cuerpo?: unknown): Promise<T> => {
    try {
      return await api<T>(metodo, ruta, cuerpo);
    } catch (error) {
      if (error instanceof ErrorDeApi && error.estado === 401) {
        sesion.cerrar();
        navegar('/iniciar-sesion', { replace: true });
      }
      throw error;
    }
  };
}
