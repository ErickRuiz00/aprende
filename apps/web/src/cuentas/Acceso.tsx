import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { api, ErrorDeApi, sesion } from '../api';
import { BotonEnlace, Campo, Dato, Etapas, Fila, Formulario, Pagina, Pie, Sello, Titulo } from '../componentes';

const REGLA = 'Mínimo 8 caracteres, con una mayúscula, una minúscula y un número.';

/** El código del enlace viaja tras «#», que el navegador no envía al servidor. */
const useCodigo = () => useLocation().hash.slice(1);

/** IU01 · HU01 */
export function Registro() {
  const [enviadoA, setEnviadoA] = useState('');
  if (enviadoA) {
    return (
      <Pagina
        seccion="Registro"
        titulo={
          <>
            <Sello icono="sobre" tono="bien" />
            <Titulo enfasis="correo." intro="Te enviamos un enlace para verificar tu cuenta. El enlace dura 24 horas.">Revisa tu</Titulo>
          </>
        }
      >
        <Dato etiqueta="Enviado a">{enviadoA}</Dato>
        <BotonEnlace a="/iniciar-sesion">Iniciar sesión</BotonEnlace>
      </Pagina>
    );
  }
  return (
    <Pagina
      seccion="Registro"
      titulo={<Titulo enfasis="cuenta." intro="Para diseñar y revisar instrumentos de investigación.">Crea tu</Titulo>}
      apoyo={<Etapas />}
    >
      <Formulario
        boton="Crear cuenta"
        enviar={async (datos) => {
          await api('POST', '/cuentas/registro', datos);
          setEnviadoA(datos.correo!.trim());
        }}
      >
        <Campo numero="01" etiqueta="Nombre completo" name="nombre" autoComplete="name" />
        <Campo numero="02" etiqueta="Institución" opcional name="institucion" autoComplete="organization" />
        <Campo numero="03" etiqueta="Correo electrónico" name="correo" type="email" autoComplete="email" />
        <div className="pareja">
          <Campo numero="04" etiqueta="Contraseña" name="contrasena" type="password" autoComplete="new-password" ayuda={REGLA} />
          <Campo numero="05" etiqueta="Confirmar contraseña" name="confirmacion" type="password" autoComplete="new-password" placeholder="Repite tu contraseña" />
        </div>
      </Formulario>
      <p className="ayuda">Te enviaremos un enlace para verificar tu correo.</p>
      <Pie pregunta="¿Ya tienes cuenta?" a="/iniciar-sesion">Iniciar sesión</Pie>
    </Pagina>
  );
}

// El enlace se usa una sola vez: se guarda la solicitud para no repetirla si React vuelve a montar la página.
const verificaciones = new Map<string, Promise<{ correo: string }>>();
function verificarUnaVez(codigo: string) {
  const previa = verificaciones.get(codigo);
  if (previa) return previa;
  const nueva = api<{ correo: string }>('POST', '/cuentas/verificacion', { codigo });
  verificaciones.set(codigo, nueva);
  return nueva;
}

/** IU02 · HU02 */
export function VerificarCorreo() {
  const codigo = useCodigo();
  const [correo, setCorreo] = useState('');
  const [error, setError] = useState<ErrorDeApi>();
  useEffect(() => {
    verificarUnaVez(codigo).then((r) => setCorreo(r.correo), setError);
  }, [codigo]);

  if (correo) {
    return (
      <Pagina
        seccion="Verificación"
        titulo={
          <>
            <Sello icono="palomita" tono="bien" />
            <Titulo enfasis="verificado." intro="Tu cuenta ya está activa. Ya puedes iniciar sesión y empezar a diseñar instrumentos.">Correo</Titulo>
          </>
        }
      >
        <Dato etiqueta="Correo verificado">{correo}</Dato>
        <BotonEnlace a="/iniciar-sesion">Iniciar sesión</BotonEnlace>
      </Pagina>
    );
  }
  if (error && (error.estado === 0 || error.estado >= 500)) {
    return <Pagina seccion="Verificación"><div className="aviso error" role="alert">{error.message} Recarga la página.</div></Pagina>;
  }
  if (error) {
    return (
      <Pagina
        seccion="Verificación"
        titulo={
          <>
            <Sello icono="alerta" tono="atencion" />
            <Titulo enfasis="válido." intro={`${error.message} Los enlaces de verificación duran 24 horas y solo pueden usarse una vez.`}>El enlace ya no es</Titulo>
          </>
        }
      >
        <ol className="pasos">
          <li><span className="numero">01</span> Regístrate de nuevo con el mismo correo.</li>
          <li><span className="numero">02</span> Recibirás un enlace nuevo; el anterior dejará de funcionar.</li>
        </ol>
        <BotonEnlace a="/registro">Crear cuenta</BotonEnlace>
        <Pie pregunta="¿Ya verificaste tu correo?" a="/iniciar-sesion">Iniciar sesión</Pie>
      </Pagina>
    );
  }
  return <Pagina seccion="Verificación"><p role="status">Verificando tu correo…</p></Pagina>;
}

/** IU03 · HU03 */
export function InicioDeSesion() {
  const navegar = useNavigate();
  return (
    <Pagina
      seccion="Acceso"
      titulo={<Titulo enfasis="instrumentos." intro="Plataforma para diseñar, revisar y aplicar instrumentos de investigación.">Accede a tus</Titulo>}
      apoyo={<Etapas />}
    >
      <Formulario
        boton="Iniciar sesión"
        enviar={async (datos) => {
          const { token } = await api<{ token: string }>('POST', '/cuentas/iniciar-sesion', datos);
          sesion.abrir(token);
          navegar('/');
        }}
      >
        <Campo numero="01" etiqueta="Correo electrónico" name="correo" type="email" autoComplete="username" />
        <Campo numero="02" etiqueta="Contraseña" name="contrasena" type="password" autoComplete="current-password" />
      </Formulario>
      <nav className="filas">
        <Fila a="/registro">Crear una cuenta</Fila>
        <Fila a="/recuperar-contrasena">Recuperar mi contraseña</Fila>
      </nav>
    </Pagina>
  );
}

/** IU04 · HU05 */
export function RecuperarContrasena() {
  const [enviadoA, setEnviadoA] = useState('');
  if (enviadoA) {
    return (
      <Pagina
        seccion="Recuperación"
        titulo={
          <>
            <Sello icono="sobre" tono="bien" />
            <Titulo enfasis="correo." intro="Si el correo corresponde a una cuenta, te enviamos un enlace para crear una contraseña nueva. El enlace dura 1 hora.">Revisa tu</Titulo>
          </>
        }
      >
        <Dato etiqueta="Enviado a">{enviadoA}</Dato>
        <BotonEnlace a="/iniciar-sesion">Volver a iniciar sesión</BotonEnlace>
      </Pagina>
    );
  }
  return (
    <Pagina
      seccion="Recuperación"
      titulo={<Titulo enfasis="contraseña." intro="Escribe el correo de tu cuenta y te enviaremos un enlace para crear una contraseña nueva.">Recupera tu</Titulo>}
    >
      <Formulario
        boton="Enviar enlace"
        enviar={async (datos) => {
          await api('POST', '/cuentas/recuperacion', datos);
          setEnviadoA(datos.correo!.trim());
        }}
      >
        <Campo numero="01" etiqueta="Correo electrónico" name="correo" type="email" autoComplete="email" ayuda="El enlace dura 1 hora y solo puede usarse una vez." />
      </Formulario>
      <nav className="filas"><Fila a="/iniciar-sesion">Volver a iniciar sesión</Fila></nav>
    </Pagina>
  );
}

/** IU05 · HU05 */
export function RestablecerContrasena() {
  const codigo = useCodigo();
  const [resultado, setResultado] = useState<'actualizada' | 'enlaceInvalido' | undefined>(codigo ? undefined : 'enlaceInvalido');
  if (resultado === 'actualizada') {
    return (
      <Pagina
        seccion="Recuperación"
        titulo={
          <>
            <Sello icono="palomita" tono="bien" />
            <Titulo enfasis="actualizada." intro="Ya puedes iniciar sesión con tu contraseña nueva.">Contraseña</Titulo>
          </>
        }
      >
        <BotonEnlace a="/iniciar-sesion">Iniciar sesión</BotonEnlace>
      </Pagina>
    );
  }
  if (resultado === 'enlaceInvalido') {
    return (
      <Pagina
        seccion="Recuperación"
        titulo={
          <>
            <Sello icono="alerta" tono="atencion" />
            <Titulo enfasis="válido." intro="Los enlaces de recuperación duran 1 hora y solo pueden usarse una vez. Solicita uno nuevo con tu correo.">El enlace ya no es</Titulo>
          </>
        }
      >
        <BotonEnlace a="/recuperar-contrasena">Solicitar un enlace nuevo</BotonEnlace>
        <Pie pregunta="¿Ya recuerdas tu contraseña?" a="/iniciar-sesion">Iniciar sesión</Pie>
      </Pagina>
    );
  }
  return (
    <Pagina
      seccion="Recuperación"
      titulo={<Titulo enfasis="contraseña nueva." intro="Será la que uses para iniciar sesión.">Elige una</Titulo>}
    >
      <Formulario
        boton="Guardar contraseña"
        enviar={async (datos) => {
          try {
            await api('POST', '/cuentas/recuperacion/restablecimiento', { ...datos, codigo });
            setResultado('actualizada');
          } catch (error) {
            if (!(error instanceof ErrorDeApi && error.estado === 404)) throw error;
            setResultado('enlaceInvalido');
          }
        }}
      >
        <Campo numero="01" etiqueta="Nueva contraseña" name="contrasena" type="password" autoComplete="new-password" ayuda={REGLA} />
        <Campo numero="02" etiqueta="Confirmar contraseña" name="confirmacion" type="password" autoComplete="new-password" placeholder="Repite tu contraseña" />
      </Formulario>
    </Pagina>
  );
}
