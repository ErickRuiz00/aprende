# SPEC — Plataforma (PWA) para el diseño, revisión, aplicación y documentación estandarizada de instrumentos de investigación educativa

**Proyecto:** TT 2027-A158, ESCOM-IPN · **Alumno:** Erick Montes Ruiz · **Director:** M. en C. Edgardo Adrián Franco Martínez
**Estado de este documento:** borrador del 30/12/2026. Ventana oficial de TT2: 27/01/2027 a 28/04/2027.

## 0. Cómo leer este documento (importante para Claude Code)

Cada afirmación lleva una etiqueta de origen. **No implementes nada con etiqueta `[DECIDIR]` sin pedir la decisión al usuario.**

| Etiqueta | Significado |
|---|---|
| `[TT1]` | Diseño ya cerrado y presentado en TT1. Es la fuente de verdad. No lo cambies sin avisar. |
| `[NUEVO]` | Surge del cambio de alcance a instrumentos de investigación **educativa**, hablado con el usuario. |
| `[PROPUESTA]` | Propuesta de diseño para el director; razonable, pero sin confirmar. Impleméntala solo después de las etapas base. |
| `[SUPUESTO]` | Inferencia de quien redactó esto. Verifica antes de apoyarte en ella. |
| `[DECIDIR]` | Decisión abierta. Pregunta al usuario. |

Archivos de apoyo en `docs/` (léelos antes de implementar la parte que corresponda):

- `docs/requerimientos.md`: 38 RF y 17 RNF `[TT1]`, texto íntegro.
- `docs/reglas-de-negocio.md`: RN-01 a RN-31 `[TT1]`, texto íntegro.
- `docs/diagramas/`: casos de uso (Figs. 10–13), C4 (Figs. 14–17), clases (Figs. 18–20) y modelo relacional (Figs. 21–22) en SVG. Son la fuente de verdad del modelo de datos.
- `docs/historial-decisiones-TT1.md`: bitácora de decisiones de TT1 (tecnologías, API, DDI, UI).
- `docs/proceso-validacion-edgardo.md`: las ocho fases de validación propuestas por el director.
- `docs/prototipo-aprende.html`: prototipo conceptual del director (datos ficticios).
- `docs/referencias/ddi-guia-borrador-v4.md`: guía borrador de la DDI Alliance para documentar preguntas y cuestionarios.
- `docs/glosario.md`.

**Agregado el 30/12/2026:** las 31 historias con sus criterios de aceptación (`docs/historias-de-usuario.md`), los endpoints de TT1 (`docs/endpoints.md`) y los mockups (`docs/mockups/`; falta el archivo de IU10).

## 1. Objetivo

Una PWA para que investigadores educativos **diseñen**, **revisen en colaboración**, **publiquen** y **apliquen** instrumentos (cuestionarios y escalas) y **documenten** su desarrollo con el estándar DDI-Lifecycle, con **trazabilidad completa** de quién hizo qué, cuándo y con qué resultado. La trazabilidad es lo que más le importa al director.

Qué es y qué no es:

- Registra y estructura la **revisión de contenido** y deja constancia de cada paso. **No certifica** que un instrumento esté «validado». «Favorable» no equivale a «validado»: validar es reunir evidencia de varios tipos para un uso y una población concretos (Standards for Educational and Psychological Testing, AERA, APA y NCME, 2014).
- No analiza datos estadísticamente en esta versión (alfa de Cronbach, análisis factorial, etc.).

## 2. Principios no negociables

1. **Trazabilidad:** toda acción relevante deja un registro que no se puede editar ni borrar (ver F5).
2. **Inmutabilidad:** una versión publicada y una respuesta enviada nunca cambian (RNF-08, RN-23, RN-30).
3. **Simplicidad:** prefiere la solución simple. El usuario rechazó diseños que le parecieron demasiado complejos (por ejemplo, redujo la API a lo esencial y dejó el formato de errores por defecto de NestJS).
4. **Costo cero:** solo tecnologías y planes gratuitos (RNF-17).
5. **Arquitectura limpia:** las reglas de negocio no dependen de la base de datos, el framework ni la interfaz, y se prueban sin ellos (RNF-15). Las cuentas están desacopladas (RNF-16).
6. **Participante anónimo y sin cuenta**, con verificación antibot (RF-31 y RF-32 en `docs/requerimientos.md`).
7. **No hagas cambios no pedidos.** Pregunta antes de ampliar alcance.

## 3. Alcance

### 3.1 Base `[TT1]` (se implementa primero, completa)

- Cuentas de investigador con verificación de correo, recuperación y cambio de contraseña (RF-01 a RF-06).
- Instrumentos con tres tipos de pregunta: opción múltiple, por rangos y abierta (RF-07 a RF-17).
- Revisión colaborativa por rondas con revisores designados, plazo, comentarios y regla de aprobación (RF-18 a RF-26, RN-10 a RN-21).
- Publicación con versión inmutable, enlace y QR (generado en la PWA), detener, reactivar y fecha límite de recolección (RF-27 a RF-30).
- Participante sin cuenta, antibot, respuesta y confirmación; respuestas inmutables; consulta del dueño; exportación CSV (RF-31 a RF-37).
- Exportación del instrumento publicado en XML DDI-Lifecycle (RF-38).

### 3.2 Nuevo alcance educativo `[NUEVO]`

El director propuso un proceso de validación en ocho fases (`docs/proceso-validacion-edgardo.md`). Es una **síntesis metodológica suya**, basada en los Standards; no es un procedimiento publicado ni una certificación. Clasificación acordada con el usuario:

| Fase | Qué hace la plataforma | Estado |
|---|---|---|
| 1 Fundamentación | Campo de **descripción del instrumento**: constructo, población y uso previsto. No es un marco teórico completo. | Cubrirá `[NUEVO]` |
| 2 Operacionalización | Dimensiones e indicadores, cada reactivo ligado a un indicador, y **matriz generada**. | `[PROPUESTA]`: versión ligera; el usuario se inclina a incluirla, falta confirmar con el director |
| 3 Construcción | Editor de instrumentos (base). | Cubrirá `[TT1]` |
| 4 Evaluación por especialistas | Revisión por rondas (base) + criterios por reactivo + respuesta del autor. | Cubrirá `[TT1]` + `[PROPUESTA]` |
| 5 Comprensión y pilotaje | La aplicación anónima ya existe. No habrá entrevistas cognitivas ni registro de incidencias. | `[DECIDIR]` (a discutir) |
| 6 Propiedades de medición | Exporta CSV; sin análisis estadístico en la plataforma. | `[DECIDIR]` (a discutir) |
| 7 Revisión y consolidación | Historial de cambios por ronda (base) + trazabilidad. | Cubrirá |
| 8 Publicación | Versión identificada e inmutable + ficha técnica. | Cubrirá |

**Fuera de alcance** (no implementar): análisis psicométrico, entrevistas cognitivas, prueba de rendimiento con respuesta correcta y calificación, entrevistas y análisis documental como tipos de instrumento, lógica de saltos, modo sin conexión para participantes, notificaciones externas más allá del correo, revisión en tiempo real, programar publicación.

`[SUPUESTO]` Una escala de tipo Likert (por ejemplo, de 1 a 5, como el ítem R07 del prototipo) se modela con una pregunta de **opción múltiple** cuyas opciones llevan valor numérico entero y único (decisión de TT1), sin crear un tipo de pregunta nuevo. Confírmalo con el usuario antes de agregar un cuarto tipo.

## 4. Arquitectura `[TT1]`

### 4.1 Contenedores

- **PWA** (React + Vite, TypeScript). No contiene reglas de negocio. Genera el código QR a partir del enlace.
- **Servicio de instrumentos** (Node.js + NestJS, TypeScript): cuentas, instrumentos, preguntas, revisión, publicación y exportación DDI. Cuentas como caso de uso aislado.
- **Servicio de respuestas** (Node.js + NestJS, TypeScript): recibe la copia inmutable de cada versión publicada, valida y guarda respuestas, estado de la recolección, consulta del dueño y exportación CSV.
- **Dos bases PostgreSQL independientes** (dos proyectos Neon): autonomía, seguridad y cuotas por proyecto. Los servicios **no acceden a la base del otro**.
- **Servicios externos:** Cloudflare Turnstile (antibot), Brevo (correo, por API HTTP porque Render no ofrece SMTP), hosting de la PWA en Cloudflare Workers, servicios en Render.

### 4.2 Decisiones ya tomadas `[TT1]`

| Tema | Decisión |
|---|---|
| Estilo de API | REST, JSON, prefijo `/api` **sin versión** en la ruta, UUID como identificadores, fechas ISO 8601 en UTC, documentación OpenAPI, CORS solo para el origen de la PWA |
| Errores | Formato por defecto de NestJS (`statusCode`, `message`, `error`); mensajes de validación en español definidos en los DTO |
| Sesión | Token firmado con **RS256**, vida de **4 horas**, sin refresco, claims `sub`, `iat`, `exp`; cabecera `Authorization: Bearer`; guardado en `localStorage` (decidido en E1: los enlaces de los correos abren pestañas nuevas); cierre de sesión solo en el cliente |
| Entre servicios | Clave de API en la cabecera `X-API-Key` (variable de entorno en ambos servicios), solo en rutas internas, nunca desde el navegador |
| Publicación | El servicio de instrumentos envía la copia con `PUT /api/interno/versiones/{versionId}`: idempotente (201 al crear, 200 si es igual, 409 si existe distinta). **El instrumento pasa a Publicado solo cuando el servicio de respuestas confirma.** |
| Dónde vive qué | DDI se exporta en instrumentos; CSV en respuestas; el estado de la recolección vive en respuestas |
| Cuentas | NestJS + base Neon propia. Regla del primer mes: si RF-01 a RF-06 no están listos y probados en el primer mes, pasar a Supabase Auth |
| Contraseñas | 8 caracteres, una mayúscula, una minúscula y un número, con confirmación; solo se guarda el hash (RNF-05). Algoritmo: argon2id |
| Participantes | Sin cuenta, anónimos; no se asocian datos que los identifiquen a la respuesta |
| Valor de opciones | El valor numérico de cada opción lo define el investigador: entero, obligatorio y único por pregunta |
| Envío de respuestas | Lista de valores con `preguntaId` y exactamente uno de `opcionId`, `rangoId` o `texto` |
| Hosting y cuotas | Render (se duerme a los 15 min, 750 h/mes, sin SMTP), Neon (1 GB por proyecto, sin respaldos automáticos). Riesgos conocidos: servicio de respuestas dormido al publicar, cupo de horas, tamaño de la base |

### 4.3 Estructura de código sugerida `[SUPUESTO]`

Monorepo con `apps/web`, `apps/instrumentos`, `apps/respuestas` y, solo si hace falta, `packages/` para tipos compartidos de contrato. En cada servicio, capas `dominio/` (entidades y reglas puras), `aplicacion/` (casos de uso), `infraestructura/` (base, correo, antibot) e `interfaces/` (controladores y DTO). El dominio no importa nada de NestJS ni de la base. El usuario decidió **no** fijar la estructura de código en el documento; es libertad de implementación, pero respeta RNF-15.

## 5. Modelo de datos

La fuente de verdad son los diagramas de `docs/diagramas/` (Figs. 18–22). Resumen del dominio `[TT1]`:

- **Investigador:** correo único e inmodificable, nombre, institución, contraseña (hash), `estaVerificado`.
- **Instrumento:** título, descripción, instrucciones, estado (Borrador, En revisión, Aprobado, Publicado), dueño. El dueño y el revisor son una **relación con un instrumento**, no roles; un investigador no revisa su propio instrumento.
- **Pregunta:** tipo, enunciado, obligatoria, posición. **Opción:** texto y valor entero único. **Rango:** límite inferior y superior, uno puede ser vacío.
- **Revisión:** designación de revisores, rondas, decisión de cada revisor, comentarios (por pregunta o generales) con autor y fecha, historial de altas y bajas de revisores por ronda.
- **Versión publicada:** copia inmutable con identificador numérico y fecha; enlace y QR únicos por instrumento.
- **Servicio de respuestas:** versión recibida, recolección (estado, fecha límite, momento de la detención), respuesta con fecha y versión, valores de la respuesta.

### 5.1 Entidades nuevas `[PROPUESTA]` (solo en el servicio de instrumentos)

| Entidad | Campos clave |
|---|---|
| Campos nuevos en **Instrumento** | `constructo`, `poblacionObjetivo`, `usoPrevisto`, `limitaciones` (todos texto) |
| **Dimension** (opcional) | `id`, `instrumentoId`, `nombre`, `descripcion` |
| **Indicador** | `id`, `instrumentoId`, `dimensionId?`, `nombre` |
| **Pregunta**, campo nuevo | `indicadorId?` (un indicador por pregunta) |
| **EvaluacionReactivo** | `rondaId`, `revisorId`, `preguntaId`, `criterio` (relevancia, claridad, congruencia, adecuación a la población), `puntaje` 1–4; único por (ronda, revisor, pregunta, criterio) |
| **RespuestaAutor** | `comentarioId`, `rondaSiguienteId?`, `decision` (aceptado, ajustado, rechazado), `justificacion`, autor, fecha |
| **InstantaneaRonda** | `rondaId`, contenido completo del instrumento al abrir la ronda (JSON). Inmutable. Es la «versión revisada» de cada ronda |
| **Evento** | `id`, `instrumentoId`, `rondaId?`, `tipo`, `actorId`, `fecha`, `datos` (JSON). Solo se agregan filas |

## 6. Reglas de negocio

Las reglas vigentes `[TT1]` están **íntegras** en `docs/reglas-de-negocio.md` (RN-01 a RN-31). Son la fuente de verdad. Las que más condicionan el diseño:

- Cuatro estados; solo el dueño edita y solo en Borrador (RN-04, RN-05, RF-14).
- Mínimo 3 revisores y plazo de revisión de 7 días por defecto (RN-10).
- Aprobación con el 75 % de los revisores **designados**, redondeado hacia arriba. Con 3 revisores equivale a unanimidad (RN-15). Se aprueba en cuanto se alcanza el mínimo y se rechaza en cuanto ya no puede alcanzarse (RN-16, RN-17).
- Al vencer el plazo, quien no decidió no cuenta como aprobación ni rechazo pero sigue en el total; sin mínimo, vuelve a Borrador (RN-18).
- Cada revisión abre una ronda; los comentarios se conservan por ronda con autor y fecha (RN-14). Un revisor puede cambiar su decisión una sola vez por ronda (RN-19).
- Publicar genera versión inmutable, enlace y QR únicos (RN-22). Modificar un publicado exige crear uno nuevo a partir de él (RN-23).
- Recolección: fecha límite obligatoria a lo más 30 días después de publicar, reactivable 120 h tras detenerla (RN-24 a RN-26).
- Respuestas: se aceptan solo con el instrumento publicado y activo; antibot al ingresar; validación de obligatorias; máximo 250 caracteres en abiertas en cliente **y** servidor; inmutables; sin límite de una respuesta por participante (RN-27 a RN-30). Solo el dueño las consulta y exporta (RN-31).

### 6.1 Reglas nuevas `[PROPUESTA]`

- **RN-33:** el instrumento debe tener constructo, población objetivo y uso previsto para enviarse a revisión. **Decidido (01/01/2027):** solo se recomienda; el sistema advierte y no bloquea.
- **RN-34:** al abrir una ronda se guarda una instantánea inmutable del contenido. Es la versión que ven los revisores.
- **RN-35:** cada revisor evalúa cada pregunta con los cuatro criterios (1 a 4) antes de emitir su decisión. `[DECIDIR]`
- **RN-36:** las evaluaciones por criterio son **evidencia, no voto**: la regla de aprobación (RN-15 a RN-18) no cambia.
- **RN-37:** antes de reenviar a revisión, el dueño responde los comentarios de la ronda anterior. `[DECIDIR]` si solo advierte o bloquea (recomendado: solo advierte).
- **RN-38:** el registro de eventos y las instantáneas no se editan ni se borran. Descartar un instrumento (RN-11) no borra su registro. **Decidido (01/01/2027):** al descartar se borran el instrumento y sus preguntas; se conservan sus eventos (con el título) y, si hubo rondas, sus instantáneas.
- **RN-39:** no se bloquea el envío a revisión por indicadores sin preguntas ni preguntas sin indicador: solo se advierte. `[DECIDIR]`

## 7. Funcionalidades nuevas

Cada una es independiente y se construye después de la base, salvo F5, que se diseña desde el inicio porque atraviesa todo.

### F5 · Trazabilidad `[NUEVO]` (prioridad 1 de las nuevas)

- Tabla `evento` solo de inserción. Eventos mínimos: creación y descarte del instrumento; cambios de estado; designación y retiro de revisores; apertura y cierre de ronda; comentario emitido; decisión emitida y cambiada; evaluación por criterio; respuesta del autor; publicación; detención, reactivación y cierre de la recolección; exportaciones.
- Las ediciones en Borrador se registran de forma gruesa (quién y cuándo editó), no cada pulsación.
- Cada evento guarda actor, fecha, ronda (si aplica) y datos mínimos; **sin contraseñas, tokens ni datos de participantes**.
- Consulta: línea de tiempo por instrumento, visible para el dueño y los revisores designados.
- Aceptación: toda transición de estado produce exactamente un evento; no existe operación de la aplicación que modifique o borre eventos o instantáneas; `[PROPUESTA]` además, el rol de base de datos de la aplicación no tiene permisos de `UPDATE` ni `DELETE` sobre esas tablas.

### F1 · Descripción del instrumento `[NUEVO]`

Campos del §5.1. Editables solo en Borrador, visibles para los revisores, parte de la instantánea y de la ficha técnica. Aceptación: un revisor ve constructo, población y uso al abrir un instrumento en revisión.

### F2 · Indicadores y matriz de operacionalización `[PROPUESTA]`

- El dueño define dimensiones (opcionales) e indicadores del instrumento y liga cada pregunta a un indicador.
- La **matriz es una vista generada** (solo lectura): por dimensión e indicador, las preguntas que lo miden. Advierte indicadores sin preguntas y preguntas sin indicador.
- Definición simple para la interfaz: «Operacionalizar es convertir una idea que no se ve en preguntas que sí se pueden contestar». Ejemplo de uso: constructo *autoeficacia en programación* → indicador *confianza para resolver problemas nuevos de programación* → reactivo R07.
- Aceptación: al cambiar el indicador de una pregunta, la matriz se actualiza; un indicador sin preguntas aparece marcado.

### F3 · Evaluación por reactivo `[PROPUESTA]`

- Cuatro criterios, escala de 1 a 4 (1 = deficiente, 2 = requiere cambios importantes, 3 = adecuado con ajustes, 4 = muy adecuado), por revisor y por pregunta. Valores y escala salen del prototipo del director.
- El dueño ve promedios por criterio y pregunta; cada revisor ve la suya. `[DECIDIR]` si los revisores ven las de otros (el prototipo habla de evaluación ciega entre revisores).
- Modificable mientras la ronda está abierta. Ver RN-35 y RN-36.
- Aceptación: el promedio por criterio de una pregunta coincide con la media de las evaluaciones emitidas; no altera el cálculo de aprobación.

### F4 · Respuesta del autor `[PROPUESTA]`

Para cada comentario de la ronda anterior el dueño registra: aceptado, ajustado o rechazado, con justificación. Los revisores lo ven en la ronda siguiente. Aceptación: cada comentario puede tener una respuesta ligada y visible en la línea de tiempo.

### F6 · Ficha técnica `[PROPUESTA]`

Documento generado (HTML descargable, `[SUPUESTO]`) de una versión publicada con: título, descripción, constructo, población, uso previsto, matriz, resumen de rondas (número, fechas, resultado, promedios por criterio), versión, identificador y limitaciones. Debe decir explícitamente que **no certifica validez universal** y qué evidencias existen y cuáles faltan. `[DECIDIR]` si muestra la identidad de los revisores.

### F7 · Exportación DDI ampliada `[PROPUESTA]` (ver §9)

## 8. API

Convenciones: ver §4.2. Los endpoints base deben salir de `docs/requerimientos.md`, las historias y el diseño de TT1; no los inventes si el usuario puede dártelos.

Endpoints nuevos `[PROPUESTA]` (servicio de instrumentos; rutas orientativas, sin versión):

| Método y ruta | Quién | Para qué |
|---|---|---|
| `PATCH /api/instrumentos/{id}` | dueño | Incluye constructo, población, uso y limitaciones |
| `POST/GET/PATCH/DELETE /api/instrumentos/{id}/indicadores` | dueño | Dimensiones e indicadores (en Borrador) |
| `GET /api/instrumentos/{id}/matriz` | dueño y revisores | Matriz generada y advertencias |
| `PUT /api/rondas/{rondaId}/evaluaciones/{preguntaId}` | revisor | Cuatro criterios para una pregunta |
| `GET /api/rondas/{rondaId}/evaluaciones` | dueño (agregado), revisor (la suya) | Consulta |
| `POST /api/comentarios/{id}/respuesta` | dueño | Respuesta del autor |
| `GET /api/instrumentos/{id}/trazabilidad` | dueño y revisores | Línea de tiempo |
| `GET /api/instrumentos/{id}/ficha-tecnica` | dueño | Versión publicada |

## 9. Exportación DDI-Lifecycle

### 9.1 Base `[TT1]`

Perfil mínimo de DDI-Lifecycle 3.3 del instrumento **publicado**: preguntas, tipos, opciones o rangos con sus códigos y versión. Los borradores no se exportan. Archivo UTF-8, `application/xml`, descarga. El XML debe ser **válido contra el esquema oficial** (RNF-13); en error (403, 404, 409, 500) no se entrega un archivo inválido. Los rangos llevan sus límites en la descripción de la categoría (propuesta de TT1, mapeo pendiente de confirmar). Esquema oficial: `https://ddialliance.org/Specification/DDI-Lifecycle/3.3/XMLSchema/instance.xsd`.

En TT1 se decidió **no** exportar respuestas, comentarios ni historial de revisión. El nuevo alcance puede cambiar esto en la ampliación.

### 9.2 Ampliación `[PROPUESTA]`

Qué dice el estándar (verificado en la documentación de DDI 3.3):

- DDI **no define estados ni reglas de aprobación**; modela cómo documentar el desarrollo de un cuestionario y sus versiones. «Development» aquí es el desarrollo y la prueba del cuestionario, no de software.
- Modelo: `DataCaptureDevelopment` contiene un `DevelopmentPlan` (qué pruebas se harán), una `DevelopmentImplementation` (su ejecución sobre un objeto, con actividades como `ContentReviewActivity` o `CognitiveExpertReviewActivity`) y `DevelopmentResults` (hallazgos, con `ResultsDate` y `ResultDetail`).
- El `QuestionItem` hereda `DevelopmentResultsReference`, que apunta a los resultados **que dieron origen a esa versión**, y las propiedades de versionado: `Version`, `VersionRationale`, `VersionResponsibility` y los atributos `versionDate` e `isPublished`.

Mapeo propuesto:

| Dato de la plataforma | Elemento DDI |
|---|---|
| Ronda de revisión | `DevelopmentImplementation` (actividad de revisión de contenido) |
| Instantánea revisada de la ronda | `DevelopmentObject` de la implementación |
| Resultado de la ronda | `DevelopmentResults` con `ResultsDate` y `ResultDetail` |
| Versión siguiente que nace de la ronda | `QuestionItem` con `DevelopmentResultsReference` |
| Motivo, autor y fecha del cambio | `VersionRationale`, `VersionResponsibility`, atributo `versionDate` |
| Constructo e indicador | `Concept` + `ConceptReference` del ítem |
| Población objetivo | `Universe` (confirmado; `QuestionItem` no puede referenciarlo, falta decidir dónde ligarlo) |
| Archivos o documentos externos | `OtherMaterial` (solo apunta; no entiende el contenido) |

**Límites verificados:** `ResultDetail` solo tiene tipo de resultado codificado, descripción de texto con formato, fecha y evaluación de requisitos. **No hay campos para puntajes por criterio y por revisor**: irían como texto o como material adjunto referenciado. DDI no tiene un elemento evidente para resultados estadísticos (fase 6). La jerarquía constructo → dimensión → indicador no está confirmada (`Concept` tiene `SubclassOfReference`, pensada para calificar un concepto). El enlace entre ronda, resultados y versión sí es trazable en DDI; el contenido fino se queda en la plataforma.

**Primer paso obligatorio (spike), HECHO el 30/12/2026:** resultados en `spikes/ddi-r07/README.md`; el XSD usa `DevelopmentImplementation`. Planteamiento original: antes de modelar todo, generar el XML de **un solo ítem** (R07 del prototipo, con sus versiones 1.0 y 1.1 y una ronda) y validarlo contra el XSD 3.3. Esto resuelve los puntos por confirmar: nombre del elemento de universo, estructura real de `ResultDetail` y dónde cabe cada dato. Nota: el ejemplo oficial «Questionnaire Development» usa `DevelopmentProcess`, mientras que la documentación del modelo 3.3 describe `DevelopmentImplementation`; el XSD decide.

**Versionado a nivel de ítem:** en TT1 el instrumento se versiona **por ronda y al publicar**, no por cada cambio ni por ítem. La versión DDI de cada ítem se deriva de la instantánea de ronda. No introduzcas versionado por edición.

## 10. Requisitos no funcionales y pruebas

Los 17 RNF `[TT1]` están en `docs/requerimientos.md`. Los de mayor impacto: capacidad de referencia (50 investigadores, 500 respuestas por instrumento, 20 participantes simultáneos); 85 % de solicitudes en menos de 5 s; eventos programados con retraso máximo de 15 min (vencimiento del plazo de revisión, cierre por vigencia, fin de la ventana de reactivación); HTTPS; hash de contraseñas; enlaces de un solo uso (24 h verificación, 1 h recuperación); inmutabilidad; confirmación de respuesta solo tras guardarla; XML DDI válido; CSV en UTF-8; PWA instalable en Android 12 o superior; costo cero.

Estrategia de pruebas `[SUPUESTO]`:

- Pruebas unitarias del dominio **sin** framework ni base: reglas RN-01 a RN-31 y nuevas (aprobación con redondeo hacia arriba, cuentas por rondas, plazos, reactivación a 120 h).
- Pruebas de integración de cada servicio con PostgreSQL real, incluido el contrato interno (idempotencia 201/200/409).
- Prueba de conformidad: el XML exportado se valida contra el XSD en la integración continua.
- Pruebas de extremo a extremo del flujo completo: crear, revisar, aprobar, publicar, responder, exportar.
- El tiempo hay que simularlo (reloj inyectable) para plazos de 7 días, 120 h y 30 días.

## 11. Plan por etapas

El alcance base de TT1 ya es grande (38 RF y 17 RNF). **Si el tiempo aprieta, lo nuevo se recorta primero.** Orden de prioridad: base → F5 trazabilidad → F3 y F4 → F1 y F2 → F6 → F7.

| Etapa | Contenido | Salida (criterio de «terminado») |
|---|---|---|
| E0 Preparación | Repositorio, integración continua, estructura de servicios, variables de entorno de ejemplo, OpenAPI. **Spike DDI de R07** (§9.2). Cuentas de Neon, Render, Brevo y Turnstile | CI en verde; XML de un ítem validado contra el XSD |
| E1 Cuentas | RF-01 a RF-06, RN-01 a RN-03, correo por Brevo, token RS256. Regla del primer mes | Registro, verificación, sesión y recuperación con pruebas |
| E2 Instrumentos | RF-07 a RF-17, RN-04 a RN-09 y RN-11; tres tipos de pregunta; **evento y base de F5**; F1 | CRUD con reglas; eventos registrados desde aquí |
| E3 Revisión | RF-18 a RF-26, RN-10 a RN-21; rondas, plazos, instantánea de ronda; F2, F3 y F4 | Flujo completo de revisión con reloj simulado |
| E4 Publicación y respuestas | RF-27 a RF-37, RN-22 a RN-31; contrato interno; Turnstile; CSV | Publicar, responder y exportar de punta a punta |
| E5 DDI | RF-38, RNF-13; ampliación §9.2 | XML válido de instrumentos con ronda |
| E6 Cierre | F6, PWA instalable, pruebas de extremo a extremo, manual de usuario, ajustes de interfaz | Demo completa; documentación |

Interfaz: los mockups (IU01–IU21) con la identidad visual de TT1 están en `docs/mockups/`; falta el archivo de IU10. El nombre de la plataforma **no está definido**: los mockups usan «Plataforma» provisionalmente. «APRENDE» es el nombre del laboratorio o de la propuesta del director; está por confirmar si es el nombre del sistema.

## 12. Decisiones abiertas

| # | Decisión | Recomendación |
|---|---|---|
| 1 | Estados: 4 de TT1, o los 6 del director (En diseño, En revisión, En pilotaje, En análisis, Apto para uso definido, Publicado). El usuario descarta «En análisis» y ve «En pilotaje» como punto a discutir | Mantener los 4 hasta decidirlo; no implementar estados nuevos antes |
| 2 | ¿«Aprobado» pasa a llamarse «Apto para uso definido»? | Pendiente con el director |
| 3 | Fase 2 (matriz de operacionalización): ¿entra? | Versión ligera de F2 |
| 4 | Fases 5 y 6: ¿hasta dónde? | Fuera, salvo decisión del director |
| 5 | RN-33, RN-35, RN-37 y RN-39 (obligatoriedad frente a advertencia) | Advertir en vez de bloquear, salvo RN-35. **RN-33 decidida (01/01/2027):** advertir |
| 6 | ¿Los revisores ven las evaluaciones de otros? | Evaluación ciega durante la ronda |
| 7 | Tensión: aprobación por porcentaje (RN-15) frente a «no forzar consenso» del prototipo | Conservar el umbral y registrar los desacuerdos |
| 8 | Identidad de los revisores en la ficha técnica | Pendiente |
| 9 | Qué se conserva al descartar un instrumento (RN-11 y RN-38) | **Decidido (01/01/2027):** los eventos y las instantáneas de ronda |
| 10 | ¿Likert con opción múltiple de valores numéricos o tipo nuevo? | Opción múltiple (sin tipo nuevo) |
| 11 | Algoritmo de hash de contraseñas | **Decidido (30/12/2026):** argon2id |
| 12 | Nombre de la plataforma | Pendiente |
| 13 | Trazabilidad entre servicios: `Evento` está solo en instrumentos, pero detener, reactivar, cerrar y exportar CSV ocurren en respuestas | Una tabla de eventos en cada servicio; la PWA une ambas líneas de tiempo |
| 14 | Revisores en Borrador: RN-12 permite designarlos, pero en la Fig. 21 la designación exige una ronda | Pendiente |
| 15 | Instrucciones: RF-07 las pide, pero faltan en la Fig. 21 y en IU08 | **Decidido (01/01/2027):** campo opcional; lo lee el participante antes de contestar |
| 16 | Institución: opcional en RF-01, obligatoria según la bitácora de IU01 | **Decidido (30/12/2026):** opcional |
| 17 | RNF-03 (15 min) con Render dormido | Evaluar los plazos en cada solicitud |

## 13. Inconsistencias detectadas en los documentos de origen

Aclárralas con el usuario antes de implementar lo que las toque:

1. **RF-11 y RN-09:** resuelto. El documento entregado dice 250 caracteres en ambos.
2. **RN-23 y RF-17:** RN-23 habla de «crear una nueva versión a partir de él»; RF-17 y las notas de TT1 dicen que se crea un **nuevo instrumento** a partir de una versión publicada, sin versiones por instrumento.
3. **RF-08 y RN-11:** descartar «mientras no haya sido publicado» (versión final) frente a «en cualquier estado» (versión anterior). Usa la final.
4. **Numeración:** resuelto el 30/12/2026. RF, RNF y RN siguen el documento entregado (38, 17 y 31). Las reglas nuevas conservan RN-33 a RN-39, por lo que RN-32 queda libre. La bitácora de TT1 usa numeraciones anteriores.
5. **Alojamiento de la PWA:** notas antiguas dicen GitHub Pages; la decisión más reciente es Cloudflare Workers.
6. **Tipo de instrumento:** resuelto. La versión final de IU07 ya no lo muestra.
7. **IU07 y respuestas:** muestra el número de respuestas y la fecha de cierre, datos del otro servicio. La PWA tendría que consultarlos aparte para cada instrumento publicado, o se quitan de la lista.
8. **Exportación DDI:** TT1 excluye historial de revisión; la ampliación (§9.2) lo incluiría.
9. **Criterios de evaluación por reactivo:** el mensaje del director (fase 4) lista cinco: relevancia, claridad, congruencia, representatividad y suficiencia. Su prototipo usa cuatro: relevancia, claridad, congruencia y adecuación a la población. Este documento usa los cuatro del prototipo (F3); confirma con el usuario.
10. **RNF-02:** resuelto. Se usa 85 %, como dice el documento entregado.
11. **Cronograma de TT2:** el protocolo y la versión de TT1 no coinciden en la duración; confirma las fechas con el usuario.

12. **Orden de los rangos:** IU11 dibuja un asa para reordenarlos, pero la Fig. 21 no guarda su posición. Se ordenan solos, de menor a mayor.
13. **«Confirmar cambios» (HU13):** la historia pide un botón para aplicar todos los cambios, pero IU09 no lo tiene y la API (Tabla 60) los aplica uno por uno. Se siguió a IU09 y a la API: cada acción se guarda al momento.

## 14. Convenciones de trabajo para Claude Code

- Lee `CLAUDE.md`, este documento y `docs/reglas-de-negocio.md` antes de escribir código.
- Trabaja por etapa y por historia. Antes de empezar una etapa, resume qué vas a hacer y qué decisiones abiertas la tocan.
- Reglas de negocio con **pruebas primero**, en el dominio puro.
- Cambios pequeños y commits claros. No hagas cambios no pedidos ni refactors de paso.
- Si algo está marcado `[DECIDIR]` o falta en este paquete, **pregunta**; no rellenes con suposiciones.
- No escribas secretos, claves ni datos reales en el repositorio. Usa `.env.example`.
- Documenta cada endpoint con OpenAPI y cada decisión de implementación que el usuario necesitará defender en el documento de TT2.
- Responde en español.
