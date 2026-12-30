const URL_INSTRUMENTOS = import.meta.env.VITE_URL_INSTRUMENTOS ?? 'http://localhost:3001';
const CLAVE = 'sesion';

export const sesion = {
  token: () => localStorage.getItem(CLAVE),
  abrir: (token: string) => localStorage.setItem(CLAVE, token),
  cerrar: () => localStorage.removeItem(CLAVE),
};

/** estado 0: no hubo respuesta del servidor. */
export class ErrorDeApi extends Error {
  constructor(
    readonly estado: number,
    readonly mensajes: string[],
  ) {
    super(mensajes.join(' '));
  }
}

/** Llama al servicio de instrumentos. Los mensajes de error vienen del servidor, que es quien valida. */
export async function api<T = void>(metodo: string, ruta: string, cuerpo?: unknown): Promise<T> {
  const token = sesion.token();
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_INSTRUMENTOS}/api${ruta}`, {
      method: metodo,
      headers: {
        ...(cuerpo !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorDeApi(0, ['No hay conexión con el servidor. Inténtalo de nuevo.']);
  }
  const texto = await respuesta.text();
  if (respuesta.ok) return (texto ? JSON.parse(texto) : undefined) as T;
  if (respuesta.status >= 500) throw new ErrorDeApi(respuesta.status, ['Ocurrió un error en el servidor. Inténtalo de nuevo.']);
  throw new ErrorDeApi(respuesta.status, [JSON.parse(texto).message].flat());
}
