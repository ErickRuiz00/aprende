import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { api, ErrorDeApi, sesion } from '../api';
import { Campo, Fila, Formulario, Icono, Pagina, Titulo } from '../componentes';

interface DatosDePerfil {
  correo: string;
  nombre: string;
  institucion: string | null;
}

/** Llama a la API; si la sesión venció (401), la cierra y lleva a iniciar sesión. */
function useApiConSesion() {
  const navegar = useNavigate();
  return async <T,>(metodo: string, ruta: string, cuerpo?: unknown): Promise<T> => {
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

function Confirmacion({ children }: { children: string }) {
  return <div className="aviso" role="status"><Icono nombre="palomita" /> {children}</div>;
}

/** IU06 · HU04 y HU07 */
export function Perfil() {
  const pedir = useApiConSesion();
  const navegar = useNavigate();
  const [aviso, setAviso] = useState<string>(useLocation().state?.aviso);
  const [perfil, setPerfil] = useState<DatosDePerfil>();
  const [error, setError] = useState('');

  useEffect(() => {
    pedir<DatosDePerfil>('GET', '/cuentas/perfil').then(setPerfil, (e: Error) => setError(e.message));
    // Solo al abrir la página.
  }, []);

  if (!perfil) {
    return <Pagina seccion="Perfil">{error ? <div className="aviso error" role="alert">{error}</div> : <p role="status">Cargando…</p>}</Pagina>;
  }
  return (
    <Pagina
      seccion="Perfil"
      aviso={aviso && <Confirmacion>{aviso}</Confirmacion>}
      titulo={<Titulo enfasis="perfil.">Tu</Titulo>}
      apoyo={
        <nav className="filas">
          <Fila a="/perfil/contrasena">Cambiar contraseña</Fila>
          <button
            className="fila salir"
            onClick={() => {
              sesion.cerrar();
              navegar('/iniciar-sesion', { replace: true });
            }}
          >
            Cerrar sesión <Icono nombre="salida" />
          </button>
        </nav>
      }
    >
      <Formulario
        boton="Guardar cambios"
        enviar={async ({ nombre, institucion }) => {
          setAviso('');
          const nuevo = await pedir<DatosDePerfil>('PATCH', '/cuentas/perfil', { nombre, institucion });
          const cambio = nuevo.nombre !== perfil.nombre || nuevo.institucion !== perfil.institucion;
          setPerfil(nuevo);
          setAviso(cambio ? 'Cambios guardados.' : 'No hay cambios por guardar.');
        }}
      >
        <Campo numero="01" etiqueta="Nombre completo" name="nombre" defaultValue={perfil.nombre} autoComplete="name" />
        <Campo numero="02" etiqueta="Institución" opcional name="institucion" defaultValue={perfil.institucion ?? ''} autoComplete="organization" />
        <Campo numero="03" etiqueta="Correo electrónico" value={perfil.correo} readOnly ayuda="El correo no se puede cambiar." />
      </Formulario>
    </Pagina>
  );
}

/** IU06 · HU06 */
export function CambiarContrasena() {
  const pedir = useApiConSesion();
  const navegar = useNavigate();
  return (
    <Pagina
      seccion="Perfil"
      titulo={
        <>
          <Link className="regreso" to="/perfil"><Icono nombre="regreso" /> Perfil</Link>
          <Titulo enfasis="contraseña.">Cambia tu</Titulo>
        </>
      }
    >
      <Formulario
        boton="Cambiar contraseña"
        enviar={async (datos) => {
          await pedir('PUT', '/cuentas/perfil/contrasena', datos);
          navegar('/perfil', { state: { aviso: 'Contraseña actualizada.' } });
        }}
      >
        <Campo numero="01" etiqueta="Contraseña actual" name="actual" type="password" autoComplete="current-password" />
        <Campo numero="02" etiqueta="Nueva contraseña" name="contrasena" type="password" autoComplete="new-password" ayuda="Mínimo 8 caracteres, con una mayúscula, una minúscula y un número." />
        <Campo numero="03" etiqueta="Confirmar nueva contraseña" name="confirmacion" type="password" autoComplete="new-password" placeholder="Repite tu nueva contraseña" />
      </Formulario>
    </Pagina>
  );
}
