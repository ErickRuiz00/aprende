import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Etapas, Icono, Titulo } from '../componentes';
import { useApiConSesion } from '../useApi';
import { Cargando, Dialogo, Etapa } from './Marco';
import { contarPreguntas, dosCifras, type Resumen } from './tipos';

const DIA = 24 * 60 * 60 * 1000;
const relativo = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });

function hace(fecha: string) {
  const inicio = (f: Date) => new Date(f).setHours(0, 0, 0, 0);
  return relativo.format(Math.round((inicio(new Date(fecha)) - inicio(new Date())) / DIA), 'day');
}

/** IU07 · HU08 y HU14 */
export function MisInstrumentos() {
  const pedir = useApiConSesion();
  const [lista, setLista] = useState<Resumen[]>();
  const [error, setError] = useState('');
  const [porDescartar, setPorDescartar] = useState<Resumen>();
  useEffect(() => {
    pedir<Resumen[]>('GET', '/instrumentos').then(setLista, (e: Error) => setError(e.message));
  }, []);
  if (!lista) return <Cargando error={error} />;

  const crear = <Link className="boton crear" to="/instrumentos/nuevo">Crear instrumento <Icono nombre="mas" /></Link>;
  if (lista.length === 0) {
    return (
      <div className="vacio">
        <Titulo enfasis="instrumentos." intro="Aún no tienes instrumentos. Crea el primero para empezar a diseñar sus preguntas.">Mis</Titulo>
        {crear}
        <Etapas />
      </div>
    );
  }
  return (
    <>
      <div className="encabezado">
        <Titulo enfasis="instrumentos.">Mis</Titulo>
        {crear}
      </div>
      <ul className="indice">
        {lista.map((i, n) => (
          <li key={i.id}>
            <span className="orden" aria-hidden="true">{dosCifras(n + 1)}</span>
            <div className="ficha">
              <h2><Link to={`/instrumentos/${i.id}`}>{i.titulo}</Link></h2>
              <p>{contarPreguntas(i.totalPreguntas)}</p>
            </div>
            <Etapa estado={i.estado} />
            <p className="detalle">Editado {hace(i.fechaEdicion)}</p>
            <div className="opciones">
              <Link className="enlace fuerte" to={`/instrumentos/${i.id}`}>{i.estado === 'Borrador' ? 'Editar' : 'Abrir'} <Icono nombre="flecha" /></Link>
              {i.estado !== 'Publicado' && <button className="enlace rojo" onClick={() => setPorDescartar(i)}>Descartar</button>}
            </div>
          </li>
        ))}
      </ul>
      {porDescartar && (
        <Dialogo
          titulo="¿Descartar este instrumento?"
          detalle={porDescartar.titulo}
          accion="Descartar"
          alConfirmar={async () => {
            await pedir('DELETE', `/instrumentos/${porDescartar.id}`);
            setLista(lista.filter((i) => i.id !== porDescartar.id));
          }}
          alCerrar={() => setPorDescartar(undefined)}
        />
      )}
    </>
  );
}
