import { type FormEvent, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes, useId, useState } from 'react';
import { Link } from 'react-router';
import { ErrorDeApi } from './api';

const TRAZOS = {
  flecha: <path d="M4 12h16m-6-6 6 6-6 6" />,
  regreso: <path d="M20 12H4m6-6-6 6 6 6" />,
  palomita: <path d="m4 13 5 5L20 7" />,
  alerta: <path d="M12 4v10m0 5v.01" />,
  sobre: <path d="M3 5h18v14H3zm0 1 9 7 9-7" />,
  ojo: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  ojoCerrado: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" /><path d="m4 20 16-16" /></>,
  candado: <><path d="M5 11h14v10H5z" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  mas: <path d="M12 4v16M4 12h16" />,
  asa: <path strokeWidth="4" d="M8 5v.01M8 12v.01M8 19v.01M16 5v.01M16 12v.01M16 19v.01" />,
  salida: <path d="M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5" />,
};

export function Icono({ nombre }: { nombre: keyof typeof TRAZOS }) {
  return (
    <svg className="icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {TRAZOS[nombre]}
    </svg>
  );
}

interface PropsDePagina {
  seccion: string;
  titulo?: ReactNode;
  aviso?: ReactNode;
  /** Contenido secundario: en móvil va al final; en escritorio, bajo el título. */
  apoyo?: ReactNode;
  children: ReactNode;
}

/** Página de cuentas. En móvil es una columna; en escritorio, el título queda a la izquierda y la tarea a la derecha. */
export function Pagina({ seccion, titulo, aviso, apoyo, children }: PropsDePagina) {
  return (
    <div className="pagina">
      <header className="barra">
        <span className="marca">Plataforma</span>
        <span className="seccion">{seccion}</span>
      </header>
      <main>
        {aviso && <div className="zona-aviso">{aviso}</div>}
        {titulo && <div className="zona-titulo">{titulo}</div>}
        <div className="zona-tarea">{children}</div>
        {apoyo && <div className="zona-apoyo">{apoyo}</div>}
      </main>
    </div>
  );
}

const ETAPAS = [
  ['Borrador', 'Diseñas las preguntas.'],
  ['En revisión', 'Otros investigadores lo evalúan.'],
  ['Aprobado', 'Al menos el 75 % de los revisores lo aceptó.'],
  ['Publicado', 'Recibes respuestas con un enlace o código QR.'],
];

/** Presenta el recorrido de un instrumento. Solo se muestra en escritorio. */
export function Etapas() {
  return (
    <ol className="etapas" aria-label="Etapas de un instrumento">
      {ETAPAS.map(([nombre, detalle]) => (
        <li key={nombre}><strong>{nombre}</strong><span>{detalle}</span></li>
      ))}
    </ol>
  );
}

export function Titulo({ children, enfasis, intro }: { children: ReactNode; enfasis: string; intro?: ReactNode }) {
  return (
    <>
      <h1>{children} <em>{enfasis}</em></h1>
      {intro && <p className="intro">{intro}</p>}
    </>
  );
}

interface PropsDeEtiqueta {
  numero: string;
  etiqueta: string;
  ayuda?: string;
  opcional?: boolean;
}

function Etiqueta({ id, numero, etiqueta, opcional }: PropsDeEtiqueta & { id: string }) {
  return (
    <label htmlFor={id}>
      <span className="numero" aria-hidden="true">{numero}</span> {etiqueta} {opcional && <span className="opcional">(opcional)</span>}
    </label>
  );
}

type PropsDeCampo = InputHTMLAttributes<HTMLInputElement> & PropsDeEtiqueta;

export function Campo({ numero, etiqueta, ayuda, opcional, type, ...resto }: PropsDeCampo) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const secreto = type === 'password';
  return (
    <div className="campo">
      <Etiqueta {...{ id, numero, etiqueta, opcional }} />
      <div className="caja">
        <input id={id} type={secreto && visible ? 'text' : type} aria-describedby={ayuda && `${id}-ayuda`} {...resto} />
        {secreto && (
          <button type="button" className="ver" onClick={() => setVisible(!visible)} aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
            <Icono nombre={visible ? 'ojoCerrado' : 'ojo'} />
          </button>
        )}
        {resto.readOnly && <Icono nombre="candado" />}
      </div>
      {ayuda && <p className="ayuda" id={`${id}-ayuda`}>{ayuda}</p>}
    </div>
  );
}

type PropsDeTexto = TextareaHTMLAttributes<HTMLTextAreaElement> & PropsDeEtiqueta;

/** Campo de varias líneas. */
export function CampoDeTexto({ numero, etiqueta, ayuda, opcional, ...resto }: PropsDeTexto) {
  const id = useId();
  return (
    <div className="campo">
      <Etiqueta {...{ id, numero, etiqueta, opcional }} />
      <textarea id={id} rows={3} aria-describedby={ayuda && `${id}-ayuda`} {...resto} />
      {ayuda && <p className="ayuda" id={`${id}-ayuda`}>{ayuda}</p>}
    </div>
  );
}

interface PropsDeFormulario {
  boton: string;
  /** Ruta a la que lleva el botón Cancelar. */
  cancelar?: string;
  enviar: (datos: Record<string, string>) => Promise<void>;
  children: ReactNode;
}

/** Formulario que muestra los mensajes del servidor. `enviar` recibe los campos por nombre. */
export function Formulario({ boton, cancelar, enviar, children }: PropsDeFormulario) {
  const [errores, setErrores] = useState<string[]>([]);
  const [enviando, setEnviando] = useState(false);

  async function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = Object.fromEntries(new FormData(evento.currentTarget)) as Record<string, string>;
    setErrores([]);
    setEnviando(true);
    try {
      await enviar(datos);
    } catch (error) {
      if (!(error instanceof ErrorDeApi)) throw error;
      setErrores(error.mensajes);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={alEnviar} noValidate>
      {children}
      {errores.length > 0 && (
        <div className="aviso error" role="alert">
          <ul>{errores.map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}
      <div className="acciones">
        <button className="boton" disabled={enviando}>{boton} <Icono nombre="flecha" /></button>
        {cancelar && <Link className="boton claro" to={cancelar}>Cancelar</Link>}
      </div>
    </form>
  );
}

export function Confirmacion({ children }: { children: ReactNode }) {
  return <div className="aviso" role="status"><Icono nombre="palomita" /> {children}</div>;
}

export function BotonEnlace({ a, children }: { a: string; children: ReactNode }) {
  return <Link className="boton" to={a}>{children} <Icono nombre="flecha" /></Link>;
}

export function Fila({ a, children }: { a: string; children: ReactNode }) {
  return <Link className="fila" to={a}>{children} <Icono nombre="flecha" /></Link>;
}

export function Pie({ pregunta, a, children }: { pregunta: string; a: string; children: ReactNode }) {
  return <p className="pie">{pregunta} <Link to={a}>{children} <Icono nombre="flecha" /></Link></p>;
}

export function Sello({ icono, tono }: { icono: keyof typeof TRAZOS; tono: 'bien' | 'atencion' }) {
  return <div className={`sello ${tono}`}><Icono nombre={icono} /></div>;
}

export function Dato({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return <dl className="dato"><dt>{etiqueta}</dt><dd>{children}</dd></dl>;
}
