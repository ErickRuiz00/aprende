// Spike DDI (SPEC §9.2): un ítem (R07), dos versiones y una ronda. Código desechable.
// Datos ficticios de docs/prototipo-aprende.html. Las fechas y la agencia son de ejemplo.
import { writeFileSync } from 'node:fs';

const AGENCIA = 'mx.ejemplo';

const esc = (t: string) =>
  t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

const identidad = (id: string, version = '1.0') =>
  `<r:Agency>${AGENCIA}</r:Agency><r:ID>${id}</r:ID><r:Version>${version}</r:Version>`;
const ref = (elemento: string, tipo: string, id: string, version = '1.0') =>
  `<${elemento}>${identidad(id, version)}<r:TypeOfObject>${tipo}</r:TypeOfObject></${elemento}>`;
const cadena = (elemento: string, t: string) =>
  `<${elemento}><r:String xml:lang="es">${esc(t)}</r:String></${elemento}>`;
const contenido = (elemento: string, t: string) =>
  `<${elemento}><r:Content xml:lang="es">${esc(t)}</r:Content></${elemento}>`;
const fragmento = (xml: string) => `  <Fragment>${xml}</Fragment>`;

const criterios: [string, string, number[]][] = [
  ['Relevancia', 'relevancia', [4, 4, 3]],
  ['Claridad', 'claridad', [3, 2, 2]],
  ['Congruencia', 'congruencia', [4, 4, 3]],
  ['Adecuación a la población', 'adecuacion', [3, 3, 4]],
];
const comentarios: [string, string][] = [
  ['A', 'La palabra «difíciles» no está operacionalizada.'],
  ['B', '«Sin ayuda» podría medir autonomía, además de autoeficacia.'],
  ['C', 'La dificultad percibida depende del nivel del estudiante.'],
];

const detalle = (tipo: string, texto: string) =>
  `<d:ResultDetail><d:TypeOfResult>${tipo}</d:TypeOfResult>${contenido('r:Description', texto)}</d:ResultDetail>`;

const pregunta = (version: string, fecha: string, texto: string, origen = '', resultados = '') =>
  fragmento(
    `<d:QuestionItem versionDate="${fecha}">${identidad('R07', version)}` +
      `<r:VersionResponsibility>Autor de ejemplo</r:VersionResponsibility>${origen}${resultados}` +
      cadena('d:QuestionItemName', 'R07') +
      `<d:QuestionText><d:LiteralText><d:Text xml:lang="es">${esc(texto)}</d:Text></d:LiteralText></d:QuestionText>` +
      `<d:CodeDomain>${ref('r:CodeListReference', 'CodeList', 'escala-1-5')}</d:CodeDomain>` +
      `<r:ResponseCardinality minimumResponses="1" maximumResponses="1"/>` +
      `${ref('r:ConceptReference', 'Concept', 'indicador-confianza')}</d:QuestionItem>`,
  );

const valores = [1, 2, 3, 4, 5];

const fragmentos = [
  fragmento(`<c:Universe>${identidad('poblacion')}${contenido('r:Label', 'Estudiantes universitarios de programación')}</c:Universe>`),
  fragmento(`<c:Concept>${identidad('constructo-autoeficacia')}${contenido('r:Label', 'Autoeficacia en programación')}</c:Concept>`),
  fragmento(
    `<c:Concept>${identidad('indicador-confianza')}${contenido('r:Label', 'Confianza para resolver problemas nuevos de programación')}` +
      `${ref('c:SubclassOfReference', 'Concept', 'constructo-autoeficacia')}</c:Concept>`,
  ),
  ...valores.map((v) => fragmento(`<l:Category>${identidad(`categoria-${v}`)}${contenido('r:Label', String(v))}</l:Category>`)),
  fragmento(
    `<l:CodeList>${identidad('escala-1-5')}${contenido('r:Label', 'Escala de 1 a 5')}` +
      valores
        .map((v) => `<l:Code>${identidad(`codigo-${v}`)}${ref('r:CategoryReference', 'Category', `categoria-${v}`)}<r:Value>${v}</r:Value></l:Code>`)
        .join('') +
      `</l:CodeList>`,
  ),
  // Versión 1.0: la que se envió a revisión.
  pregunta('1.0', '2026-11-02', 'Soy capaz de resolver problemas de programación difíciles sin ayuda de otras personas.'),
  // Ronda 1: actividad, ejecución sobre R07 1.0 y resultados.
  fragmento(`<d:ContentReviewActivity>${identidad('revision-contenido')}${contenido('r:Label', 'Revisión de contenido')}</d:ContentReviewActivity>`),
  fragmento(
    `<d:DevelopmentImplementation>${identidad('ronda-1')}${contenido('r:Label', 'Ronda 1')}` +
      ref('d:DevelopmentActivityReference', 'ContentReviewActivity', 'revision-contenido') +
      `<d:DevelopmentObject>${ref('r:QuestionReference', 'QuestionItem', 'R07', '1.0')}</d:DevelopmentObject></d:DevelopmentImplementation>`,
  ),
  fragmento(
    `<d:DevelopmentResults>${identidad('resultados-ronda-1')}` +
      contenido('r:Description', 'Se solicitan cambios por problemas de claridad y congruencia.') +
      ref('d:DevelopmentImplementationReference', 'DevelopmentImplementation', 'ronda-1') +
      `<d:ResultsDate><r:SimpleDate>2026-11-09</r:SimpleDate></d:ResultsDate>` +
      criterios
        .map(([nombre, codigo, p]) =>
          detalle(`criterio-${codigo}`, `${nombre}: A=${p[0]}, B=${p[1]}, C=${p[2]}; promedio ${(p.reduce((a, b) => a + b) / p.length).toFixed(2)} (escala de 1 a 4).`),
        )
        .join('') +
      comentarios.map(([quien, texto]) => detalle('comentario', `Revisor ${quien}: ${texto}`)).join('') +
      `</d:DevelopmentResults>`,
  ),
  // Versión 1.1: nace de la ronda 1.
  pregunta(
    '1.1',
    '2026-11-12',
    'Confío en mi capacidad para desarrollar una solución algorítmica ante problemas de programación que no he resuelto previamente.',
    `<r:VersionRationale>${cadena('r:RationaleDescription', 'Se sustituyó «difíciles» por «que no he resuelto previamente» y se retiró «sin ayuda».')}</r:VersionRationale>` +
      `<r:BasedOnObject>${ref('r:BasedOnReference', 'QuestionItem', 'R07', '1.0')}</r:BasedOnObject>`,
    ref('d:DevelopmentResultsReference', 'DevelopmentResults', 'resultados-ronda-1'),
  ),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<FragmentInstance xmlns="ddi:instance:3_3" xmlns:r="ddi:reusable:3_3" xmlns:d="ddi:datacollection:3_3" xmlns:c="ddi:conceptualcomponent:3_3" xmlns:l="ddi:logicalproduct:3_3">
  ${ref('TopLevelReference', 'QuestionItem', 'R07', '1.1')}
${fragmentos.join('\n')}
</FragmentInstance>
`;

writeFileSync(new URL('./r07.xml', import.meta.url), xml, 'utf8');
console.log('Generado r07.xml');
