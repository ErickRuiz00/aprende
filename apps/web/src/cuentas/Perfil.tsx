import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { sesion } from '../api';
import { Campo, Confirmacion, Fila, Formulario, Icono, Pagina, Titulo } from '../componentes';
import { useApiConSesion } from '../useApi';

interface DatosDePerfil {
  correo: string;
  nombre: string;
  institucion: string | null;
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
      titulo={
        <>
          <Link className="regreso" to="/instrumentos"><Icono nombre="regreso" /> Mis instrumentos</Link>
          <Titulo enfasis="perfil.">Tu</Titulo>
        </>
      }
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
