import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router';
import { sesion } from '../api';
import { Icono } from '../componentes';
import { useApiConSesion } from '../useApi';
import type { Estado } from './tipos';

/** Barra superior y ancho común de las páginas de instrumentos. */
export function Marco() {
  const pedir = useApiConSesion();
  const navegar = useNavigate();
  const [nombre, setNombre] = useState('');
  useEffect(() => {
    // Si falla, la barra solo queda sin el nombre.
    pedir<{ nombre: string }>('GET', '/cuentas/perfil').then((p) => setNombre(p.nombre), () => {});
  }, []);
  return (
    <div className="marco">
      <header className="barra">
        <Link className="marca" to="/instrumentos">Plataforma</Link>
        <nav>
          <span className="nombre">{nombre}</span>
          <Link to="/perfil">Mi perfil</Link>
          <button
            className="enlace cerrar"
            onClick={() => {
              sesion.cerrar();
              navegar('/iniciar-sesion', { replace: true });
            }}
          >
            Cerrar sesión
          </button>
        </nav>
      </header>
      <main><Outlet /></main>
    </div>
  );
}

export function Regreso({ a, children }: { a: string; children: ReactNode }) {
  return <Link className="regreso" to={a}><Icono nombre="regreso" /> {children}</Link>;
}

const ESTADOS: Record<Estado, [nombre: string, avance: number]> = {
  Borrador: ['Borrador', 1],
  EnRevision: ['En revisión', 2],
  Aprobado: ['Aprobado', 3],
  Publicado: ['Publicado', 4],
};

/** Avance del instrumento en sus cuatro estados. */
export function Etapa({ estado }: { estado: Estado }) {
  const [nombre, avance] = ESTADOS[estado];
  return (
    <span className={`etapa ${estado}`}>
      <span className="avance" aria-hidden="true">{[1, 2, 3, 4].map((n) => <i key={n} className={n <= avance ? 'lleno' : ''} />)}</span>
      <strong>{nombre}</strong>
    </span>
  );
}

/** Paginador de los dos pasos del diseño. */
export function Pasos({ actual, id }: { actual: 1 | 2; id?: string }) {
  return (
    <ol className="paginador">
      <li className="listo" aria-current={actual === 1 ? 'step' : undefined}>
        {actual === 2 ? <Link to={`/instrumentos/${id}/datos`}><span className="numero">01</span> Datos</Link> : <><span className="numero">01</span> Datos</>}
      </li>
      <li className={actual === 2 ? 'listo' : ''} aria-current={actual === 2 ? 'step' : undefined}>
        {actual === 1 && id ? <Link to={`/instrumentos/${id}`}><span className="numero">02</span> Preguntas</Link> : <><span className="numero">02</span> Preguntas</>}
      </li>
    </ol>
  );
}

export function Cargando({ error }: { error: string }) {
  return error ? <><div className="aviso error" role="alert">{error}</div><Regreso a="/instrumentos">Mis instrumentos</Regreso></> : <p role="status">Cargando…</p>;
}

interface PropsDeDialogo {
  titulo: string;
  detalle: string;
  accion: string;
  alConfirmar: () => Promise<void>;
  alCerrar: () => void;
}

/** Pide confirmar una acción irreversible. */
export function Dialogo({ titulo, detalle, accion, alConfirmar, alCerrar }: PropsDeDialogo) {
  const ventana = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  useEffect(() => ventana.current?.showModal(), []);

  async function confirmar() {
    setEnviando(true);
    try {
      await alConfirmar();
      alCerrar();
    } catch (e) {
      setError((e as Error).message);
      setEnviando(false);
    }
  }
  return (
    <dialog ref={ventana} onClose={alCerrar} aria-labelledby="titulo-dialogo">
      <h2 id="titulo-dialogo">{titulo}</h2>
      <p><strong>{detalle}</strong></p>
      <p className="ayuda">Esta acción no se puede deshacer.</p>
      {error && <div className="aviso error" role="alert">{error}</div>}
      <button className="boton peligro" disabled={enviando} onClick={confirmar}>{accion}</button>
      <button className="boton claro" disabled={enviando} onClick={() => ventana.current?.close()} autoFocus>Cancelar</button>
    </dialog>
  );
}
