import { useNavigate } from 'react-router';
import { Campo, CampoDeTexto, Formulario, Titulo } from '../componentes';
import { useApiConSesion } from '../useApi';
import { Cargando, Pasos, Regreso } from './Marco';
import { type Instrumento, useInstrumento } from './tipos';

function Campos({ actual }: { actual?: Instrumento }) {
  return (
    <div className="columnas">
      <div>
        <Campo numero="01" etiqueta="Título" name="titulo" defaultValue={actual?.titulo} maxLength={200} ayuda="Es el nombre con el que verás el instrumento en tu lista." />
        <CampoDeTexto numero="02" etiqueta="Descripción" opcional name="descripcion" defaultValue={actual?.descripcion ?? ''} maxLength={5000} ayuda="Explica de qué trata el instrumento." />
        <CampoDeTexto numero="03" etiqueta="Instrucciones" opcional name="instrucciones" defaultValue={actual?.instrucciones ?? ''} maxLength={5000} ayuda="Las lee quien responde, antes de empezar. Por ejemplo: «Elige la opción que mejor te describa»." />
      </div>
      <section className="grupo">
        <h2>Qué mide y para quién</h2>
        <p className="ayuda">Ayuda a tus revisores a evaluar si las preguntas son adecuadas. Puedes completarlo después.</p>
        <CampoDeTexto numero="04" etiqueta="Constructo" opcional name="constructo" defaultValue={actual?.constructo ?? ''} maxLength={5000} rows={2} ayuda="Lo que el instrumento mide. Por ejemplo: autoeficacia en programación." />
        <CampoDeTexto numero="05" etiqueta="Población objetivo" opcional name="poblacionObjetivo" defaultValue={actual?.poblacionObjetivo ?? ''} maxLength={5000} rows={2} ayuda="A quién se dirige. Por ejemplo: estudiantes de primer semestre de ingeniería." />
        <CampoDeTexto numero="06" etiqueta="Uso previsto" opcional name="usoPrevisto" defaultValue={actual?.usoPrevisto ?? ''} maxLength={5000} rows={2} ayuda="Para qué se usarán los resultados." />
        <CampoDeTexto numero="07" etiqueta="Limitaciones" opcional name="limitaciones" defaultValue={actual?.limitaciones ?? ''} maxLength={5000} rows={2} ayuda="Para qué no debería usarse." />
      </section>
    </div>
  );
}

/** IU08 · HU09 */
export function CrearInstrumento() {
  const pedir = useApiConSesion();
  const navegar = useNavigate();
  return (
    <>
      <Regreso a="/instrumentos">Mis instrumentos</Regreso>
      <Pasos actual={1} />
      <Titulo enfasis="instrumento." intro="Paso 1 de 2 · Solo el título es obligatorio; en el siguiente paso agregarás las preguntas.">Crear</Titulo>
      <div className="formulario">
        <Formulario
          boton="Siguiente"
          cancelar="/instrumentos"
          enviar={async (datos) => {
            const { id } = await pedir<Instrumento>('POST', '/instrumentos', datos);
            navegar(`/instrumentos/${id}`, { replace: true });
          }}
        >
          <Campos />
        </Formulario>
      </div>
    </>
  );
}

/** IU08, al volver del paso 2 */
export function EditarDatos() {
  const { instrumento, error, pedir } = useInstrumento();
  const navegar = useNavigate();
  if (!instrumento) return <Cargando error={error} />;
  const editor = `/instrumentos/${instrumento.id}`;
  return (
    <>
      <Regreso a="/instrumentos">Mis instrumentos</Regreso>
      <Pasos actual={1} id={instrumento.id} />
      <Titulo enfasis="instrumento." intro="Paso 1 de 2 · Solo el título es obligatorio.">Datos del</Titulo>
      <div className="formulario">
        <Formulario
          boton="Guardar"
          cancelar={editor}
          enviar={async (datos) => {
            await pedir('PATCH', editor, datos);
            navegar(editor);
          }}
        >
          <Campos actual={instrumento} />
        </Formulario>
      </div>
    </>
  );
}
