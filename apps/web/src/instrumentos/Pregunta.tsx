import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { CampoDeTexto, Formulario, Icono, Titulo } from '../componentes';
import { Asa, useOrden } from './Asa';
import { Cargando, Regreso } from './Marco';
import { dosCifras, type Instrumento, type Pregunta, type Tipo, useInstrumento } from './tipos';

const TEXTOS: Record<Tipo, [enfasis: string, intro: string]> = {
  OpcionMultiple: ['de opción múltiple.', 'Quien responde elige una de las opciones.'],
  PorRangos: ['por rangos.', 'Quien responde elige el rango en el que se ubica su respuesta.'],
  Abierta: ['abierta.', 'Quien responde escribe su respuesta con sus propias palabras.'],
};

interface Opcion {
  clave: number;
  valor: string;
  texto: string;
}
interface Rango {
  clave: number;
  etiqueta: string;
  inferior: string;
  superior: string;
}

let ultima = 0;
const clave = () => ++ultima;

/** Vacío es nulo. Lo que no es un entero se envía tal cual, para que el servidor indique el error. */
function aNumero(texto: string) {
  const limpio = texto.trim();
  if (!limpio) return null;
  return /^[+-]?\d+$/.test(limpio) ? Number(limpio) : limpio;
}

const cambiar = <T extends { clave: number }>(lista: T[], id: number, datos: Partial<T>) =>
  lista.map((e) => (e.clave === id ? { ...e, ...datos } : e));

function Opciones({ opciones, setOpciones }: { opciones: Opcion[]; setOpciones: (o: Opcion[]) => void }) {
  const { asa, clase } = useOrden(opciones.length, (de, a) => setOpciones(opciones.toSpliced(de, 1).toSpliced(a, 0, opciones[de]!)));
  const siguiente = Math.max(0, ...opciones.map((o) => Number(o.valor) || 0)) + 1;
  return (
    <fieldset className="campo">
      <legend><span className="numero" aria-hidden="true">02</span> Opciones</legend>
      <div className="renglones" data-lista>
        {opciones.map((o, i) => (
          <div key={o.clave} className={`renglon ${clase(i)}`}>
            <Asa nombre={`la opción ${i + 1}`} {...asa(i)} />
            <label className="corto"><span>Valor</span><input aria-label={`Valor de la opción ${i + 1}`} inputMode="numeric" value={o.valor} onChange={(e) => setOpciones(cambiar(opciones, o.clave, { valor: e.target.value }))} /></label>
            <label className="largo"><span>Texto</span><input aria-label={`Texto de la opción ${i + 1}`} maxLength={500} value={o.texto} onChange={(e) => setOpciones(cambiar(opciones, o.clave, { texto: e.target.value }))} /></label>
            <button type="button" className="enlace rojo" aria-label={`Quitar la opción ${i + 1}`} onClick={() => setOpciones(opciones.filter((x) => x !== o))}>Quitar</button>
          </div>
        ))}
      </div>
      <button type="button" className="boton claro" onClick={() => setOpciones([...opciones, { clave: clave(), valor: String(siguiente), texto: '' }])}>Agregar opción <Icono nombre="mas" /></button>
      <p className="ayuda">El valor es un número entero, distinto en cada opción. Aparecerá en tus datos exportados.</p>
    </fieldset>
  );
}

function Rangos({ rangos, setRangos }: { rangos: Rango[]; setRangos: (r: Rango[]) => void }) {
  return (
    <fieldset className="campo">
      <legend><span className="numero" aria-hidden="true">02</span> Rangos</legend>
      <div className="renglones">
        {rangos.map((r, i) => (
          <div key={r.clave} className="renglon de-rango">
            <label className="largo"><span>Etiqueta</span><input aria-label={`Etiqueta del rango ${i + 1}`} maxLength={500} value={r.etiqueta} onChange={(e) => setRangos(cambiar(rangos, r.clave, { etiqueta: e.target.value }))} /></label>
            <label className="corto"><span>Desde</span><input aria-label={`Límite inferior del rango ${i + 1}`} inputMode="numeric" placeholder="Sin límite" value={r.inferior} onChange={(e) => setRangos(cambiar(rangos, r.clave, { inferior: e.target.value }))} /></label>
            <label className="corto"><span>Hasta</span><input aria-label={`Límite superior del rango ${i + 1}`} inputMode="numeric" placeholder="Sin límite" value={r.superior} onChange={(e) => setRangos(cambiar(rangos, r.clave, { superior: e.target.value }))} /></label>
            <button type="button" className="enlace rojo" aria-label={`Quitar el rango ${i + 1}`} onClick={() => setRangos(rangos.filter((x) => x !== r))}>Quitar</button>
          </div>
        ))}
      </div>
      <button type="button" className="boton claro" onClick={() => setRangos([...rangos, { clave: clave(), etiqueta: '', inferior: '', superior: '' }])}>Agregar rango <Icono nombre="mas" /></button>
      <p className="ayuda">Usa números enteros; ambos límites se incluyen en el rango. Los rangos no pueden traslaparse y se ordenan solos al guardar. Si queda algún valor sin cubrir, verás un aviso.</p>
    </fieldset>
  );
}

interface PropsDeFormulario {
  instrumento: Instrumento;
  tipo: Tipo;
  actual?: Pregunta;
  guardar: (datos: unknown) => Promise<unknown>;
}

/** IU10, IU11 e IU12 · HU10 a HU13 */
function FormularioDePregunta({ instrumento, tipo, actual, guardar }: PropsDeFormulario) {
  const navegar = useNavigate();
  const editor = `/instrumentos/${instrumento.id}`;
  const [obligatoria, setObligatoria] = useState(actual?.obligatoria ?? true);
  const [opciones, setOpciones] = useState<Opcion[]>(() =>
    actual?.opciones?.map((o) => ({ clave: clave(), valor: String(o.valor), texto: o.texto })) ?? ['1', '2'].map((valor) => ({ clave: clave(), valor, texto: '' })),
  );
  const [rangos, setRangos] = useState<Rango[]>(() =>
    actual?.rangos?.map((r) => ({ clave: clave(), etiqueta: r.etiqueta, inferior: String(r.inferior ?? ''), superior: String(r.superior ?? '') }))
      ?? [1, 2].map(() => ({ clave: clave(), etiqueta: '', inferior: '', superior: '' })),
  );
  const [enfasis, intro] = TEXTOS[tipo];
  const lugar = actual ? instrumento.preguntas.indexOf(actual) + 1 : instrumento.preguntas.length + 1;

  return (
    <>
      <Regreso a={editor}>{instrumento.titulo}</Regreso>
      <p className="antetitulo">{actual ? 'Editar' : 'Nueva'} pregunta {dosCifras(lugar)}</p>
      <Titulo enfasis={enfasis} intro={intro}>Pregunta</Titulo>
      <div className="formulario">
        <Formulario
          boton="Guardar pregunta"
          cancelar={editor}
          enviar={async ({ enunciado }) => {
            await guardar({
              tipo,
              enunciado,
              obligatoria,
              ...(tipo === 'OpcionMultiple' && { opciones: opciones.map((o) => ({ texto: o.texto, valor: aNumero(o.valor) })) }),
              ...(tipo === 'PorRangos' && { rangos: rangos.map((r) => ({ etiqueta: r.etiqueta, inferior: aNumero(r.inferior), superior: aNumero(r.superior) })) }),
            });
            navegar(editor);
          }}
        >
          <div className="columnas de-pregunta">
            <CampoDeTexto numero="01" etiqueta="Enunciado" name="enunciado" defaultValue={actual?.enunciado} maxLength={2000} />
            {tipo === 'OpcionMultiple' && <Opciones {...{ opciones, setOpciones }} />}
            {tipo === 'PorRangos' && <Rangos {...{ rangos, setRangos }} />}
            {tipo === 'Abierta' && (
              <div className="campo">
                <p className="seccion"><span className="numero" aria-hidden="true">02</span> Respuesta abierta</p>
                <p className="respuesta alta">Aquí escribirá su respuesta quien conteste. <span>0 / 250 caracteres</span></p>
                <p className="ayuda">Quien responde puede escribir hasta 250 caracteres. Este límite es el mismo para todas las preguntas abiertas.</p>
              </div>
            )}
            <fieldset className="campo">
              <legend><span className="numero" aria-hidden="true">03</span> Respuesta</legend>
              <label className="casilla grande">
                <input type="checkbox" checked={obligatoria} onChange={(e) => setObligatoria(e.target.checked)} />
                <span><strong>Obligatoria</strong>{obligatoria ? 'Quien responde debe contestarla para poder enviar el instrumento.' : 'Si no la marcas, quien responde puede dejarla en blanco.'}</span>
              </label>
            </fieldset>
          </div>
        </Formulario>
      </div>
    </>
  );
}

export function NuevaPregunta() {
  const { tipo } = useParams();
  const { instrumento, error, pedir } = useInstrumento();
  if (!instrumento) return <Cargando error={error} />;
  const editor = `/instrumentos/${instrumento.id}`;
  if (!tipo || !(tipo in TEXTOS) || instrumento.estado !== 'Borrador') return <Navigate to={editor} replace />;
  return <FormularioDePregunta instrumento={instrumento} tipo={tipo as Tipo} guardar={(datos) => pedir('POST', `${editor}/preguntas`, datos)} />;
}

export function EditarPregunta() {
  const { preguntaId } = useParams();
  const { instrumento, error, pedir } = useInstrumento();
  if (!instrumento) return <Cargando error={error} />;
  const editor = `/instrumentos/${instrumento.id}`;
  const actual = instrumento.preguntas.find((p) => p.id === preguntaId);
  if (!actual || instrumento.estado !== 'Borrador') return <Navigate to={editor} replace />;
  return <FormularioDePregunta instrumento={instrumento} tipo={actual.tipo} actual={actual} guardar={(datos) => pedir('PUT', `${editor}/preguntas/${actual.id}`, datos)} />;
}
