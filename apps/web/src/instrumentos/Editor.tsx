import { useState } from 'react';
import { Link } from 'react-router';
import { Icono } from '../componentes';
import { Asa, useOrden } from './Asa';
import { Cargando, Dialogo, Etapa, Pasos, Regreso } from './Marco';
import { contarPreguntas, dosCifras, type Instrumento, NOMBRE_DE_TIPO, type Pregunta, type Tipo, useInstrumento } from './tipos';

const TIPOS: Tipo[] = ['OpcionMultiple', 'PorRangos', 'Abierta'];

function limites(inferior: number | null, superior: number | null) {
  if (inferior === null) return `hasta ${superior}`;
  if (superior === null) return `${inferior} en adelante`;
  return inferior === superior ? String(inferior) : `${inferior} – ${superior}`;
}

/** La pregunta como la verá quien responde. */
function Contenido({ pregunta }: { pregunta: Pregunta }) {
  if (pregunta.tipo === 'OpcionMultiple') {
    return <ul className="valores">{pregunta.opciones!.map((o) => <li key={o.id}><span className="valor">{o.valor}</span> {o.texto}</li>)}</ul>;
  }
  if (pregunta.tipo === 'PorRangos') {
    return <ul className="rangos">{pregunta.rangos!.map((r) => <li key={r.id}>{r.etiqueta} <span>{limites(r.inferior, r.superior)}</span></li>)}</ul>;
  }
  return <p className="respuesta">Respuesta de texto · máximo 250 caracteres</p>;
}

const DATOS = [
  ['descripcion', 'Descripción'],
  ['instrucciones', 'Instrucciones'],
  ['constructo', 'Constructo'],
  ['poblacionObjetivo', 'Población objetivo'],
  ['usoPrevisto', 'Uso previsto'],
  ['limitaciones', 'Limitaciones'],
] as const;

/** Datos del instrumento que ya se escribieron. */
function Datos({ instrumento }: { instrumento: Instrumento }) {
  const escritos = DATOS.filter(([campo]) => instrumento[campo]);
  if (escritos.length === 0) return null;
  return (
    <section className="datos">
      <h2 className="seccion">Datos del instrumento</h2>
      <dl>{escritos.map(([campo, nombre]) => <div key={campo}><dt>{nombre}</dt><dd>{instrumento[campo]}</dd></div>)}</dl>
    </section>
  );
}

/** IU09 · HU13 */
export function Editor() {
  const { instrumento, setInstrumento, error, pedir } = useInstrumento();
  const [porEliminar, setPorEliminar] = useState<Pregunta>();
  const [falla, setFalla] = useState('');
  const preguntas = instrumento?.preguntas ?? [];

  async function cambiar(metodo: string, ruta: string, cuerpo?: unknown) {
    setFalla('');
    setInstrumento(await pedir<Instrumento>(metodo, `/instrumentos/${instrumento!.id}/preguntas/${ruta}`, cuerpo));
  }
  const intentar = (cambio: Promise<void>) => cambio.catch((e: Error) => setFalla(e.message));

  const { asa, clase } = useOrden(preguntas.length, async (de, a) => {
    const { id } = preguntas[de]!;
    await intentar(cambiar('PUT', `${id}/posicion`, { posicion: a + 1 }));
    document.getElementById(`asa-${id}`)?.focus();
  });

  if (!instrumento) return <Cargando error={error} />;
  const base = `/instrumentos/${instrumento.id}`;
  const editable = instrumento.estado === 'Borrador';
  return (
    <>
      <Regreso a="/instrumentos">Mis instrumentos</Regreso>
      {editable && <Pasos actual={2} id={instrumento.id} />}
      <h1>{instrumento.titulo}</h1>
      <p className="estado"><Etapa estado={instrumento.estado} /> · {contarPreguntas(preguntas.length)}</p>
      {falla && <div className="aviso error" role="alert">{falla}</div>}

      <div className="editor">
        <div className="lista">
          <div className="cabecera">
            <h2 className="seccion">Preguntas</h2>
            {editable && preguntas.length > 1 && <span><Icono nombre="asa" /> Arrastra para cambiar el orden</span>}
          </div>
          <ol className="preguntas" data-lista>
            {preguntas.map((p, i) => (
              <li key={p.id} className={clase(i)}>
                {editable && <Asa id={`asa-${p.id}`} nombre={`la pregunta ${i + 1}`} {...asa(i)} />}
                <span className="orden" aria-hidden="true">{dosCifras(i + 1)}</span>
                <div className="cuerpo">
                  <p className="tipo">
                    <span>{NOMBRE_DE_TIPO[p.tipo]}</span>
                    <label className="casilla">
                      <input
                        type="checkbox"
                        checked={p.obligatoria}
                        disabled={!editable}
                        onChange={() => intentar(cambiar('PUT', p.id, { ...p, obligatoria: !p.obligatoria }))}
                      />
                      {p.obligatoria ? 'Obligatoria' : 'Opcional'}
                    </label>
                  </p>
                  <h3>{p.enunciado}</h3>
                  <Contenido pregunta={p} />
                  {p.avisos.map((aviso) => <p key={aviso} className="advertencia"><Icono nombre="alerta" /> {aviso}</p>)}
                </div>
                {editable && (
                  <div className="opciones">
                    <Link className="enlace fuerte" to={`${base}/preguntas/${p.id}`}>Editar</Link>
                    <button className="enlace" onClick={() => intentar(cambiar('POST', `${p.id}/duplicados`))}>Duplicar</button>
                    <button className="enlace rojo" onClick={() => setPorEliminar(p)}>Eliminar</button>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>

        <aside className="lado">
          {editable && (
            <>
              <section className="agregar">
                <h2 className="seccion">Agregar pregunta</h2>
                <div>{TIPOS.map((t) => <Link key={t} className="boton claro" to={`${base}/preguntas/nueva/${t}`}>{NOMBRE_DE_TIPO[t]} <Icono nombre="mas" /></Link>)}</div>
              </section>
              {instrumento.pendientes.length > 0 && (
                <section className="revision">
                  <h2>Antes de enviar a revisión</h2>
                  <ul>{instrumento.pendientes.map((p) => <li key={p}>{p}</li>)}</ul>
                </section>
              )}
              {instrumento.avisos.length > 0 && (
                <section className="revision recomendado">
                  <h2>Recomendado para tus revisores</h2>
                  <ul>{instrumento.avisos.map((a) => <li key={a}>{a}</li>)}</ul>
                  <Link className="enlace fuerte" to={`${base}/datos`}>Completar los datos <Icono nombre="flecha" /></Link>
                </section>
              )}
            </>
          )}
          <Datos instrumento={instrumento} />
        </aside>
      </div>
      {editable && <Link className="boton claro atras" to={`${base}/datos`}><Icono nombre="regreso" /> Atrás</Link>}
      {porEliminar && (
        <Dialogo
          titulo="¿Eliminar esta pregunta?"
          detalle={porEliminar.enunciado}
          accion="Eliminar"
          alConfirmar={() => cambiar('DELETE', porEliminar.id)}
          alCerrar={() => setPorEliminar(undefined)}
        />
      )}
    </>
  );
}
